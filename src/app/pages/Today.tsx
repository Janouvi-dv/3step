import { useMemo, useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router";
import {
  Sparkles, Plus, PartyPopper, Zap, ChevronLeft, ChevronRight,
  CalendarDays, X, Clock, AlertTriangle, Star, User, Pencil, RefreshCw,
} from "lucide-react";
import { cn } from "../components/ui/utils";
import { TaskCard } from "../components/TaskCard";
import { toast } from "sonner";
import { motion, AnimatePresence } from "motion/react";
import { useTasks } from "../hooks/useTasks";
import { getDailyBrief, aiReschedule, aiSimplify, rescheduleOverdue, type RescheduledTask } from "../utils/api";
import { useAuth } from "../components/AuthGuard";
import type { Task } from "../types";

function toDateStr(d: Date) {
  return d.toISOString().split("T")[0];
}

function getWeekDays(refDate: Date) {
  const dow = refDate.getDay();
  const monday = new Date(refDate);
  monday.setDate(refDate.getDate() - (dow === 0 ? 6 : dow - 1));
  const names = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  return names.map((day, i) => {
    const d = new Date(monday);
    d.setDate(monday.getDate() + i);
    return { label: day, date: d.getDate(), fullDate: toDateStr(d), isToday: toDateStr(d) === toDateStr(new Date()) };
  });
}

function getRelativeLabel(dateStr: string) {
  const today = toDateStr(new Date());
  const tomorrow = new Date(); tomorrow.setDate(tomorrow.getDate() + 1);
  const yesterday = new Date(); yesterday.setDate(yesterday.getDate() - 1);
  if (dateStr === today) return "Today";
  if (dateStr === toDateStr(tomorrow)) return "Tomorrow";
  if (dateStr === toDateStr(yesterday)) return "Yesterday";
  const d = new Date(dateStr + "T12:00:00");
  return d.toLocaleDateString("en-US", { weekday: "long", month: "short", day: "numeric" });
}

const IMPORTANCE_OPTIONS = [
  { value: "High", label: "Urgent", icon: AlertTriangle, color: "#D5583C", bg: "#FFEAE3", desc: "Must be done today — high impact" },
  { value: "Medium", label: "Important", icon: Star, color: "#E8A838", bg: "#FFF8EB", desc: "Should be done — meaningful progress" },
  { value: "Low", label: "Nice to do", icon: Clock, color: "#9BC184", bg: "#F0F9EB", desc: "Can wait if needed — low pressure" },
] as const;

const PERSONAL_COLOR = "#885053";
const PERSONAL_TIMES = ["08:00", "12:30", "18:00"];

const container = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.06 } },
};
const item = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { type: "spring" as const, stiffness: 300, damping: 30 } },
};

export function Today() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { tasks: allTasks, loading, updateTask: modifyTask, addTask, deleteTask: removeTask, refresh } = useTasks();

  const todayStr = useMemo(() => toDateStr(new Date()), []);
  const [selectedDate, setSelectedDate] = useState(todayStr);
  const [weekOffset, setWeekOffset] = useState(0);
  const [brief, setBrief] = useState<{ message: string; motivation: string; focusTip: string } | null>(null);
  const [showCelebration, setShowCelebration] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newImportance, setNewImportance] = useState<"High" | "Medium" | "Low">("Medium");
  const [newWhyMatters, setNewWhyMatters] = useState("");
  const [adding, setAdding] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editTime, setEditTime] = useState("");
  const [editDuration, setEditDuration] = useState("");
  const [saving, setSaving] = useState(false);
  const [rescheduledInfo, setRescheduledInfo] = useState<RescheduledTask[] | null>(null);

  const weekRef = useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() + weekOffset * 7);
    return d;
  }, [weekOffset]);

  const DAYS = useMemo(() => getWeekDays(weekRef), [weekRef]);

  const dayTasks = useMemo(
    () => allTasks.filter(t => t.scheduledDate === selectedDate),
    [allTasks, selectedDate],
  );

  const personalTasks = useMemo(
    () => dayTasks.filter(t => t.isPersonal),
    [dayTasks],
  );

  const projectTasks = useMemo(
    () => dayTasks.filter(t => !t.isPersonal),
    [dayTasks],
  );

  const completedCount = dayTasks.filter(t => t.completed).length;
  const allDone = dayTasks.length > 0 && completedCount === dayTasks.length;
  const isSelectedToday = selectedDate === todayStr;
  const dayLabel = getRelativeLabel(selectedDate);
  const personalLimitReached = personalTasks.length >= 3;

  const taskCountByDate = useMemo(() => {
    const map: Record<string, number> = {};
    for (const t of allTasks) {
      if (t.scheduledDate) {
        map[t.scheduledDate] = (map[t.scheduledDate] || 0) + 1;
      }
    }
    return map;
  }, [allTasks]);

  useEffect(() => {
    rescheduleOverdue().then((res) => {
      if (res.rescheduled > 0) {
        refresh();
        setRescheduledInfo(res.tasks);
        setTimeout(() => setRescheduledInfo(null), 15000);
      }
    }).catch(() => {});
  }, []);

  useEffect(() => {
    if (isSelectedToday) {
      getDailyBrief().then(setBrief).catch(() => {});
    }
  }, [completedCount, isSelectedToday]);

  useEffect(() => {
    if (allDone && isSelectedToday) {
      setShowCelebration(true);
      const t = setTimeout(() => setShowCelebration(false), 6000);
      return () => clearTimeout(t);
    }
  }, [allDone, isSelectedToday]);

  const handleComplete = useCallback(async (id: string) => {
    try {
      await modifyTask(id, { completed: true });
      toast.success("Task completed!", { description: "Great job staying focused!" });
    } catch {
      toast.error("Failed to update task");
    }
  }, [modifyTask]);

  const handleReschedule = useCallback(async (id: string) => {
    try {
      const r = await aiReschedule(id);
      toast.info("AI rescheduled", { description: r.message });
      refresh();
    } catch {
      toast.error("Failed to reschedule");
    }
  }, [refresh]);

  const handleSimplify = useCallback(async (id: string) => {
    try {
      const r = await aiSimplify(id);
      toast.success("AI simplified!", { description: r.message });
      refresh();
    } catch {
      toast.error("Failed to simplify");
    }
  }, [refresh]);

  const handleAddPersonalTask = useCallback(async () => {
    if (!newTitle.trim()) { toast.error("Enter a task title"); return; }
    if (personalLimitReached) { toast.error("Max 3 personal tasks per day"); return; }

    setAdding(true);
    try {
      await addTask({
        title: newTitle.trim(),
        subtitle: `${newImportance} priority · Personal`,
        time: PERSONAL_TIMES[personalTasks.length] || "12:00",
        duration: "30 min",
        color: PERSONAL_COLOR,
        priority: newImportance,
        isPersonal: true,
        completed: false,
        whyItMatters: newWhyMatters.trim() || undefined,
        scheduledDate: selectedDate,
      });
      toast.success("Personal task added!");
      setNewTitle("");
      setNewImportance("Medium");
      setNewWhyMatters("");
      setShowAddModal(false);
    } catch {
      toast.error("Failed to add task");
    } finally {
      setAdding(false);
    }
  }, [newTitle, newImportance, newWhyMatters, personalTasks.length, personalLimitReached, selectedDate, addTask]);

  const handleEdit = useCallback((task: Task) => {
    setEditingTask(task);
    setEditTitle(task.title);
    setEditTime(task.time || "09:00");
    setEditDuration(task.duration || "30 min");
  }, []);

  const handleSaveEdit = useCallback(async () => {
    if (!editingTask || !editTitle.trim()) return;
    setSaving(true);
    try {
      await modifyTask(editingTask.id, {
        title: editTitle.trim(),
        time: editTime,
        duration: editDuration,
      });
      toast.success("Task updated!");
      setEditingTask(null);
    } catch {
      toast.error("Failed to update task");
    } finally {
      setSaving(false);
    }
  }, [editingTask, editTitle, editTime, editDuration, modifyTask]);

  const handleDelete = useCallback(async (task: Task) => {
    try {
      await removeTask(task.id);
      toast.success("Task deleted");
      refresh();
    } catch {
      toast.error("Failed to delete task");
    }
  }, [removeTask, refresh]);

  const handlePrevWeek = () => setWeekOffset(w => w - 1);
  const handleNextWeek = () => setWeekOffset(w => w + 1);
  const handleGoToday = () => {
    setWeekOffset(0);
    setSelectedDate(todayStr);
  };

  return (
    <div className="min-h-screen bg-background" style={{ paddingTop: "env(safe-area-inset-top)" }}>
      {/* Celebration overlay */}
      <AnimatePresence>
        {showCelebration && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm"
          >
            <motion.div
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
              transition={{ type: "spring", stiffness: 200, damping: 20 }}
              className="bg-white rounded-[32px] p-8 mx-6 text-center shadow-2xl max-w-sm"
            >
              <motion.div
                animate={{ rotate: [0, -10, 10, -10, 0], scale: [1, 1.2, 1] }}
                transition={{ duration: 1.5, repeat: 2 }}
                className="w-20 h-20 rounded-full bg-gradient-to-br from-[#FFDCA8] to-[#D5583C] mx-auto mb-5 flex items-center justify-center"
              >
                <PartyPopper className="w-10 h-10 text-white" />
              </motion.div>
              <h2 className="text-2xl font-bold text-gray-900 mb-2">All steps done!</h2>
              <p className="text-muted-foreground mb-6">
                You've completed today's plan. Consistency builds success — see you tomorrow!
              </p>
              <button
                onClick={() => setShowCelebration(false)}
                className="px-8 py-3 rounded-full bg-gradient-to-r from-[#D5583C] to-[#9BC184] text-white font-semibold shadow-lg touch-manipulation"
              >
                Thank you!
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Add Personal Task Modal */}
      <AnimatePresence>
        {showAddModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/40 backdrop-blur-sm"
            onClick={() => setShowAddModal(false)}
          >
            <motion.div
              initial={{ y: 100, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 100, opacity: 0 }}
              transition={{ type: "spring", stiffness: 300, damping: 30 }}
              className="bg-white rounded-t-[32px] sm:rounded-[32px] p-6 w-full sm:max-w-md sm:mx-6 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Modal header */}
              <div className="flex items-center justify-between mb-5">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-[#885053] flex items-center justify-center">
                    <User className="w-4 h-4 text-white" />
                  </div>
                  <div>
                    <h3 className="font-bold text-gray-900">Personal Task</h3>
                    <p className="text-[10px] text-gray-400">{personalTasks.length}/3 used · {dayLabel}</p>
                  </div>
                </div>
                <button
                  onClick={() => setShowAddModal(false)}
                  className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center touch-manipulation"
                >
                  <X className="w-4 h-4 text-gray-500" />
                </button>
              </div>

              {/* Task title */}
              <div className="mb-4">
                <label htmlFor="personal-title" className="block text-xs font-semibold text-gray-500 mb-1.5 uppercase tracking-wider">
                  What do you need to do?
                </label>
                <input
                  id="personal-title"
                  type="text"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleAddPersonalTask()}
                  placeholder="e.g. Go to the gym, Call the bank..."
                  autoFocus
                  className="w-full px-4 py-3 rounded-2xl bg-gray-50 border-2 border-gray-200 focus:border-[#885053] outline-none text-sm transition-colors"
                />
              </div>

              {/* Importance selector (table) */}
              <div className="mb-4">
                <label className="block text-xs font-semibold text-gray-500 mb-2 uppercase tracking-wider">
                  How important is it?
                </label>
                <div className="space-y-2">
                  {IMPORTANCE_OPTIONS.map((opt) => {
                    const selected = newImportance === opt.value;
                    const Icon = opt.icon;
                    return (
                      <button
                        key={opt.value}
                        onClick={() => setNewImportance(opt.value as any)}
                        className={cn(
                          "w-full flex items-center gap-3 p-3 rounded-xl border-2 transition-all text-left touch-manipulation",
                          selected
                            ? "border-current shadow-sm"
                            : "border-gray-100 hover:border-gray-200",
                        )}
                        style={selected ? { borderColor: opt.color, backgroundColor: opt.bg } : undefined}
                      >
                        <div
                          className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
                          style={{ backgroundColor: selected ? opt.color : "#f3f4f6" }}
                        >
                          <Icon className="w-4 h-4" style={{ color: selected ? "white" : opt.color }} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className={cn("text-sm font-semibold", selected ? "text-gray-900" : "text-gray-600")}>
                            {opt.label}
                          </p>
                          <p className="text-[11px] text-gray-400">{opt.desc}</p>
                        </div>
                        <div
                          className={cn(
                            "w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0",
                            selected ? "border-current" : "border-gray-300",
                          )}
                          style={selected ? { borderColor: opt.color } : undefined}
                        >
                          {selected && (
                            <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: opt.color }} />
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Why it matters */}
              <div className="mb-5">
                <label htmlFor="personal-why" className="block text-xs font-semibold text-gray-500 mb-1.5 uppercase tracking-wider">
                  Why does it matter? <span className="text-gray-300 normal-case">(optional)</span>
                </label>
                <textarea
                  id="personal-why"
                  value={newWhyMatters}
                  onChange={(e) => setNewWhyMatters(e.target.value)}
                  placeholder="Helps me stay healthy, avoids late fees..."
                  rows={2}
                  className="w-full px-4 py-3 rounded-2xl bg-gray-50 border-2 border-gray-200 focus:border-[#885053] outline-none text-sm transition-colors resize-none"
                />
              </div>

              {/* Add button */}
              <button
                onClick={handleAddPersonalTask}
                disabled={!newTitle.trim() || adding}
                className="w-full py-3.5 rounded-2xl bg-[#885053] text-white font-bold text-sm shadow-md hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 touch-manipulation"
              >
                {adding ? (
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <>
                    <Plus className="w-4 h-4" />
                    Add Personal Task
                  </>
                )}
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Edit Task Modal */}
      <AnimatePresence>
        {editingTask && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/40 backdrop-blur-sm"
            onClick={() => setEditingTask(null)}
          >
            <motion.div
              initial={{ y: 100, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 100, opacity: 0 }}
              transition={{ type: "spring", stiffness: 300, damping: 30 }}
              className="bg-white rounded-t-[32px] sm:rounded-[32px] p-6 w-full sm:max-w-md sm:mx-6 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-5">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-[#D5583C] flex items-center justify-center">
                    <Pencil className="w-4 h-4 text-white" />
                  </div>
                  <h3 className="font-bold text-gray-900">Edit Task</h3>
                </div>
                <button
                  onClick={() => setEditingTask(null)}
                  className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center touch-manipulation"
                >
                  <X className="w-4 h-4 text-gray-500" />
                </button>
              </div>

              <div className="mb-4">
                <label htmlFor="edit-title" className="block text-xs font-semibold text-gray-500 mb-1.5 uppercase tracking-wider">
                  Task name
                </label>
                <input
                  id="edit-title"
                  type="text"
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleSaveEdit()}
                  autoFocus
                  className="w-full px-4 py-3 rounded-2xl bg-gray-50 border-2 border-gray-200 focus:border-[#D5583C] outline-none text-sm transition-colors"
                />
              </div>

              <div className="grid grid-cols-2 gap-3 mb-4">
                <div>
                  <label htmlFor="edit-time" className="block text-xs font-semibold text-gray-500 mb-1.5 uppercase tracking-wider">
                    Time
                  </label>
                  <input
                    id="edit-time"
                    type="time"
                    value={editTime}
                    onChange={(e) => setEditTime(e.target.value)}
                    className="w-full px-4 py-3 rounded-2xl bg-gray-50 border-2 border-gray-200 focus:border-[#D5583C] outline-none text-sm transition-colors"
                  />
                </div>
                <div>
                  <label htmlFor="edit-duration" className="block text-xs font-semibold text-gray-500 mb-1.5 uppercase tracking-wider">
                    Duration
                  </label>
                  <input
                    id="edit-duration"
                    type="text"
                    value={editDuration}
                    onChange={(e) => setEditDuration(e.target.value)}
                    placeholder="e.g. 30 min"
                    className="w-full px-4 py-3 rounded-2xl bg-gray-50 border-2 border-gray-200 focus:border-[#D5583C] outline-none text-sm transition-colors"
                  />
                </div>
              </div>

              <button
                onClick={handleSaveEdit}
                disabled={!editTitle.trim() || saving}
                className="w-full py-3.5 rounded-2xl bg-[#D5583C] text-white font-bold text-sm shadow-md hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 touch-manipulation"
              >
                {saving ? (
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  "Save Changes"
                )}
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.div variants={container} initial="hidden" animate="show" className="px-4 sm:px-6 py-4 sm:py-6">
        {/* Header */}
        <motion.div variants={item} className="flex justify-between items-center mb-6 sm:mb-8">
          <div>
            <h1 className="text-2xl sm:text-[28px] font-bold text-gray-900">
              Hi, {user?.user_metadata?.full_name?.split(" ")[0] || "there"}
            </h1>
          </div>
          <button
            onClick={() => navigate("/settings")}
            className="w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-[#D5583C] flex items-center justify-center text-white font-bold text-lg shadow-sm flex-shrink-0 touch-manipulation"
          >
            {user?.user_metadata?.full_name?.charAt(0)?.toUpperCase() || "?"}
          </button>
        </motion.div>

        {/* Week nav + Day selector */}
        <motion.div variants={item} className="mb-6 sm:mb-8">
          <div className="flex items-center justify-between mb-3">
            <button
              onClick={handlePrevWeek}
              className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-gray-100 transition-colors touch-manipulation"
              aria-label="Previous week"
            >
              <ChevronLeft className="w-4 h-4 text-gray-500" />
            </button>

            {weekOffset !== 0 ? (
              <button
                onClick={handleGoToday}
                className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FFEAE3] text-[#D5583C] text-xs font-bold touch-manipulation"
              >
                <CalendarDays className="w-3 h-3" />
                Go to today
              </button>
            ) : (
              <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
                {weekRef.toLocaleDateString("en-US", { month: "long", year: "numeric" })}
              </span>
            )}

            <button
              onClick={handleNextWeek}
              className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-gray-100 transition-colors touch-manipulation"
              aria-label="Next week"
            >
              <ChevronRight className="w-4 h-4 text-gray-500" />
            </button>
          </div>

          <div className="flex justify-between items-center gap-1" role="listbox" aria-label="Days of the week">
            {DAYS.map((d) => {
              const isSelected = d.fullDate === selectedDate;
              const hasTasks = (taskCountByDate[d.fullDate] || 0) > 0;

              return (
                <button
                  key={d.fullDate}
                  onClick={() => setSelectedDate(d.fullDate)}
                  aria-label={`${d.label} ${d.date}`}
                  aria-selected={isSelected}
                  className="flex flex-col items-center gap-1.5 sm:gap-2 flex-1 touch-manipulation"
                >
                  <span className={cn(
                    "text-[10px] sm:text-xs font-medium transition-colors",
                    isSelected ? "text-[#D5583C]" : "text-gray-400",
                  )}>
                    {d.label}
                  </span>
                  <div
                    className={cn(
                      "w-9 h-9 sm:w-10 sm:h-10 rounded-full flex items-center justify-center text-xs sm:text-sm font-semibold transition-all relative",
                      isSelected
                        ? "bg-[#D5583C] text-white shadow-md shadow-[#D5583C]/20 scale-110"
                        : d.isToday
                        ? "bg-[#D5583C]/15 text-[#D5583C] ring-2 ring-[#D5583C]/30"
                        : "bg-[#1C1C1E] text-white",
                    )}
                  >
                    {d.date}
                    {hasTasks && !isSelected && (
                      <span className="absolute -bottom-0.5 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-[#D5583C]" />
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </motion.div>

        {/* Rescheduled tasks banner */}
        <AnimatePresence>
          {rescheduledInfo && rescheduledInfo.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: -12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              className="mb-4"
            >
              <div className="bg-gradient-to-r from-[#D5583C]/10 to-[#99A0CB]/10 border border-[#D5583C]/20 rounded-[20px] p-4 relative">
                <button
                  onClick={() => setRescheduledInfo(null)}
                  className="absolute top-3 right-3 w-6 h-6 rounded-full bg-black/5 flex items-center justify-center touch-manipulation"
                >
                  <X className="w-3 h-3 text-gray-400" />
                </button>
                <div className="flex items-center gap-2.5 mb-2.5">
                  <div className="w-8 h-8 rounded-full bg-[#D5583C] flex items-center justify-center">
                    <RefreshCw className="w-4 h-4 text-white" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-gray-900">
                      {rescheduledInfo.length} task{rescheduledInfo.length > 1 ? "s" : ""} rescheduled
                    </p>
                    <p className="text-[11px] text-gray-500">Incomplete tasks moved to the next day</p>
                  </div>
                </div>
                <div className="space-y-1.5 ml-[42px]">
                  {rescheduledInfo.map((t, i) => (
                    <div key={i} className="flex items-center gap-2 text-xs">
                      <span className="font-semibold text-gray-800 truncate flex-1">{t.title}</span>
                      <span className="text-gray-400 flex-shrink-0">{t.from}</span>
                      <span className="text-[#D5583C] flex-shrink-0">→</span>
                      <span className="font-semibold text-[#D5583C] flex-shrink-0">{t.to}</span>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="md:grid md:grid-cols-2 md:gap-6">
          {/* AI Brief — only for today */}
          {isSelectedToday && (
            <div className="mb-6 sm:mb-8 md:mb-0">
              <motion.div variants={item} className="space-y-3">
                {/* Main AI card */}
                <div className="relative rounded-[28px] sm:rounded-[32px] overflow-hidden shadow-lg">
                  <div className="absolute inset-0 bg-gradient-to-br from-[#1C1C1E] via-[#2A2A2E] to-[#1C1C1E]" />
                  <div className="absolute top-0 right-0 w-40 h-40 bg-gradient-to-bl from-[#D5583C]/20 to-transparent rounded-full blur-2xl pointer-events-none" />
                  <div className="absolute bottom-0 left-0 w-32 h-32 bg-gradient-to-tr from-[#FFDCA8]/10 to-transparent rounded-full blur-2xl pointer-events-none" />

                  <div className="relative p-5 sm:p-6">
                    <div className="flex items-center gap-3 mb-4">
                      <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-[#FFDCA8] via-[#D5583C] to-[#C14A33] flex items-center justify-center shadow-lg relative overflow-hidden">
                        <div className="absolute inset-0 bg-gradient-to-t from-black/10 to-transparent pointer-events-none" />
                        <svg width="20" height="20" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg" className="text-white relative z-10" aria-hidden="true">
                          <rect x="4" y="8" width="8" height="16" rx="2" fill="currentColor" />
                          <rect x="14" y="4" width="8" height="24" rx="2" fill="currentColor" fillOpacity="0.9" />
                          <rect x="24" y="10" width="4" height="12" rx="2" fill="currentColor" fillOpacity="0.7" />
                        </svg>
                      </div>
                      <div>
                        <p className="text-sm font-bold text-white">3Step AI</p>
                        <div className="flex items-center gap-1.5">
                          <div className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
                          <span className="text-[10px] text-gray-400 font-medium">Personalized for you</span>
                        </div>
                      </div>
                    </div>

                    <p className="text-base sm:text-lg font-semibold text-white mb-2 leading-snug">
                      {brief?.message || "Preparing your daily brief..."}
                    </p>
                    {brief?.motivation && (
                      <p className="text-sm text-gray-400 font-medium leading-relaxed">{brief.motivation}</p>
                    )}
                  </div>
                </div>

                {/* Focus tip pill */}
                {brief?.focusTip && (
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                    className="bg-gradient-to-r from-[#D5583C]/10 to-[#FFDCA8]/10 border border-[#D5583C]/15 rounded-2xl p-4 flex items-start gap-3"
                  >
                    <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#FFDCA8] via-[#D5583C] to-[#C14A33] flex items-center justify-center flex-shrink-0 mt-0.5 shadow-sm">
                      <svg width="14" height="14" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg" className="text-white" aria-hidden="true">
                        <rect x="4" y="8" width="8" height="16" rx="2" fill="currentColor" />
                        <rect x="14" y="4" width="8" height="24" rx="2" fill="currentColor" fillOpacity="0.9" />
                        <rect x="24" y="10" width="4" height="12" rx="2" fill="currentColor" fillOpacity="0.7" />
                      </svg>
                    </div>
                    <div>
                      <p className="text-[10px] font-bold text-[#D5583C] uppercase tracking-wider mb-1">Focus Tip</p>
                      <p className="text-sm text-gray-700 font-medium leading-relaxed">{brief.focusTip}</p>
                    </div>
                  </motion.div>
                )}
              </motion.div>
            </div>
          )}

          {/* Tasks for the selected day */}
          <div className={isSelectedToday ? "" : "md:col-span-2"}>
            {/* Project tasks header */}
            <motion.div variants={item} className="flex justify-between items-end mb-3 sm:mb-4">
              <div>
                <h2 className="text-lg sm:text-xl font-bold text-gray-900">
                  {allDone && isSelectedToday ? "Completed!" : `${dayLabel}'s Plan`}
                </h2>
                {dayTasks.length > 0 && (
                  <p className="text-xs text-gray-400 mt-0.5">{completedCount}/{dayTasks.length} completed</p>
                )}
              </div>
              <button
                onClick={() => navigate("/ai-chat")}
                className="text-sm font-medium text-gray-400 hover:text-gray-600 min-h-[44px] flex items-center touch-manipulation"
              >
                New plan
              </button>
            </motion.div>

            {/* Progress bar */}
            {dayTasks.length > 0 && (
              <motion.div variants={item} className="mb-4">
                <div className="bg-white rounded-[20px] p-4 shadow-sm">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-sm font-semibold text-gray-900">{dayLabel}'s Progress</span>
                    <span className="text-sm font-bold text-[#D5583C]">{completedCount}/{dayTasks.length}</span>
                  </div>
                  <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                    <motion.div
                      key={selectedDate}
                      initial={{ width: 0 }}
                      animate={{ width: `${dayTasks.length > 0 ? (completedCount / dayTasks.length) * 100 : 0}%` }}
                      transition={{ duration: 0.8, ease: [0.25, 0.1, 0.25, 1] }}
                      className="h-full rounded-full bg-gradient-to-r from-[#D5583C] to-[#9BC184]"
                    />
                  </div>
                </div>
              </motion.div>
            )}

            {/* Project tasks */}
            {loading ? (
              <motion.div variants={item} className="flex items-center justify-center py-12">
                <div className="w-8 h-8 border-4 border-[#D5583C]/20 border-t-[#D5583C] rounded-full animate-spin" />
              </motion.div>
            ) : projectTasks.length === 0 && personalTasks.length === 0 ? (
              <motion.div variants={item} className="text-center py-12">
                <div className="w-20 h-20 rounded-full bg-gradient-to-br from-[#FFDCA8] via-[#D5583C] to-[#C14A33] mx-auto mb-4 flex items-center justify-center shadow-lg relative overflow-hidden">
                  <div className="absolute inset-0 bg-gradient-to-t from-black/10 to-transparent pointer-events-none" />
                  <div className="absolute top-2 left-3 w-8 h-8 bg-white/20 blur-xl rounded-full pointer-events-none" />
                  <svg width="40" height="40" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg" className="text-white drop-shadow-md relative z-10" aria-hidden="true">
                    <rect x="4" y="8" width="8" height="16" rx="2" fill="currentColor" />
                    <rect x="14" y="4" width="8" height="24" rx="2" fill="currentColor" fillOpacity="0.9" />
                    <rect x="24" y="10" width="4" height="12" rx="2" fill="currentColor" fillOpacity="0.7" />
                  </svg>
                </div>
                <p className="text-muted-foreground mb-1 font-medium">
                  {isSelectedToday ? "No tasks yet" : `No tasks for ${dayLabel}`}
                </p>
                <p className="text-sm text-muted-foreground mb-5">
                  {isSelectedToday
                    ? "AI will generate your personalized 3-step plan"
                    : "Tasks will appear here when your plan covers this day"}
                </p>
                {isSelectedToday && (
                  <button
                    onClick={() => navigate("/ai-chat")}
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-gradient-to-r from-[#D5583C] to-[#D5583C]/80 text-white font-semibold shadow-lg touch-manipulation"
                  >
                    <Plus className="w-4 h-4" />
                    Create your plan
                  </button>
                )}
              </motion.div>
            ) : (
              <AnimatePresence mode="wait">
                <motion.div
                  key={selectedDate}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.2 }}
                  className="space-y-3 sm:space-y-4"
                >
                  {/* Project tasks */}
                  {projectTasks.map((task, i) => (
                    <motion.div
                      key={task.id}
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.06 }}
                    >
                      <div className={cn(task.completed && "opacity-60")}>
                        <TaskCard
                          title={task.title}
                          subtitle={task.completed ? "Completed" : task.subtitle}
                          time={task.time}
                          duration={task.duration}
                          color={task.color}
                          isPersonal={task.completed}
                          onComplete={task.completed ? undefined : () => handleComplete(task.id)}
                          onReschedule={task.completed ? undefined : () => handleReschedule(task.id)}
                          onSimplify={task.completed ? undefined : () => handleSimplify(task.id)}
                          onEdit={() => handleEdit(task)}
                          onDelete={() => handleDelete(task)}
                          onClick={() => navigate(`/task/${task.id}`)}
                        />
                      </div>
                    </motion.div>
                  ))}

                  {/* Personal tasks section */}
                  {personalTasks.length > 0 && (
                    <>
                      <div className="flex items-center gap-2 pt-2">
                        <User className="w-4 h-4 text-[#885053]" />
                        <span className="text-xs font-bold text-[#885053] uppercase tracking-wider">Personal</span>
                        <div className="h-px flex-1 bg-[#885053]/15" />
                        <span className="text-[10px] text-gray-400 font-semibold">{personalTasks.length}/3</span>
                      </div>
                      {personalTasks.map((task, i) => (
                        <motion.div
                          key={task.id}
                          initial={{ opacity: 0, y: 12 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: (projectTasks.length + i) * 0.06 }}
                        >
                          <div className={cn(task.completed && "opacity-60")}>
                            <TaskCard
                              title={task.title}
                              subtitle={task.completed ? "Completed" : task.subtitle}
                              time={task.time}
                              duration={task.duration}
                              color={task.color}
                              isPersonal={task.completed}
                              onComplete={task.completed ? undefined : () => handleComplete(task.id)}
                              onReschedule={task.completed ? undefined : () => handleReschedule(task.id)}
                              onEdit={() => handleEdit(task)}
                              onDelete={() => handleDelete(task)}
                              onClick={() => navigate(`/task/${task.id}`)}
                            />
                          </div>
                        </motion.div>
                      ))}
                    </>
                  )}
                </motion.div>
              </AnimatePresence>
            )}

            {/* Add personal task button */}
            {!loading && (
              <motion.div variants={item} className="mt-4">
                <button
                  onClick={() => {
                    if (personalLimitReached) {
                      toast.error("Max 3 personal tasks per day", { description: "Complete or remove one to add more." });
                      return;
                    }
                    setShowAddModal(true);
                  }}
                  className={cn(
                    "w-full py-3.5 rounded-2xl border-2 border-dashed font-semibold text-sm flex items-center justify-center gap-2 transition-all touch-manipulation",
                    personalLimitReached
                      ? "border-gray-200 text-gray-300 cursor-not-allowed"
                      : "border-[#885053]/30 text-[#885053] hover:border-[#885053]/50 hover:bg-[#885053]/5",
                  )}
                >
                  <User className="w-4 h-4" />
                  {personalLimitReached
                    ? `Personal tasks full (${personalTasks.length}/3)`
                    : `Add personal task (${personalTasks.length}/3)`}
                </button>
              </motion.div>
            )}
          </div>
        </div>
      </motion.div>
    </div>
  );
}
