import { useMemo, useState } from "react";
import { useNavigate } from "react-router";
import { Sparkles, ChevronLeft, ChevronRight, CalendarDays, CheckCircle2 } from "lucide-react";
import { TopBar } from "../components/TopBar";
import { toast } from "sonner";
import { motion } from "motion/react";
import { useTasks } from "../hooks/useTasks";
import { cn } from "../components/ui/utils";

function toDateStr(d: Date) {
  return d.toISOString().split("T")[0];
}

const DAY_COLORS = ["#D5583C", "#99A0CB", "#9BC184", "#885053", "#4D4D4E", "#CAC64F", "#348CA0"];
const DAY_NAMES = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

function getWeekDates(refDate: Date) {
  const dow = refDate.getDay();
  const monday = new Date(refDate);
  monday.setDate(refDate.getDate() - (dow === 0 ? 6 : dow - 1));
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(monday);
    d.setDate(monday.getDate() + i);
    return d;
  });
}

const container = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.05 } },
};
const item = {
  hidden: { opacity: 0, y: 16, scale: 0.97 },
  show: { opacity: 1, y: 0, scale: 1, transition: { type: "spring" as const, stiffness: 300, damping: 30 } },
};

export function WeekView() {
  const navigate = useNavigate();
  const { tasks: allTasks } = useTasks();
  const [weekOffset, setWeekOffset] = useState(0);

  const weekRef = useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() + weekOffset * 7);
    return d;
  }, [weekOffset]);

  const weekDates = useMemo(() => getWeekDates(weekRef), [weekRef]);

  const tasksByDate = useMemo(() => {
    const map: Record<string, typeof allTasks> = {};
    for (const t of allTasks) {
      if (t.scheduledDate) {
        if (!map[t.scheduledDate]) map[t.scheduledDate] = [];
        map[t.scheduledDate].push(t);
      }
    }
    return map;
  }, [allTasks]);

  const totalWeekTasks = weekDates.reduce((s, d) => s + (tasksByDate[toDateStr(d)]?.length || 0), 0);
  const completedWeekTasks = weekDates.reduce(
    (s, d) => s + (tasksByDate[toDateStr(d)]?.filter(t => t.completed).length || 0), 0,
  );

  const mondayStr = weekDates[0].toLocaleDateString("en-US", { month: "short", day: "numeric" });
  const sundayStr = weekDates[6].toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  const todayStr = toDateStr(new Date());

  return (
    <div className="min-h-screen flex flex-col bg-background pb-20">
      <TopBar showBack title="Week View" />

      <motion.div
        variants={container}
        initial="hidden"
        animate="show"
        className="px-6 py-4 flex-1"
      >
        {/* Week header with nav */}
        <motion.div variants={item} className="flex items-center justify-between mb-2">
          <button
            onClick={() => setWeekOffset(w => w - 1)}
            className="w-9 h-9 rounded-full flex items-center justify-center hover:bg-gray-100 transition-colors touch-manipulation"
            aria-label="Previous week"
          >
            <ChevronLeft className="w-5 h-5 text-gray-400" />
          </button>

          {weekOffset !== 0 ? (
            <button
              onClick={() => setWeekOffset(0)}
              className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FFEAE3] text-[#D5583C] text-xs font-bold touch-manipulation"
            >
              <CalendarDays className="w-3 h-3" />
              This week
            </button>
          ) : (
            <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Current week</span>
          )}

          <button
            onClick={() => setWeekOffset(w => w + 1)}
            className="w-9 h-9 rounded-full flex items-center justify-center hover:bg-gray-100 transition-colors touch-manipulation"
            aria-label="Next week"
          >
            <ChevronRight className="w-5 h-5 text-gray-400" />
          </button>
        </motion.div>

        <motion.div variants={item} className="mb-6">
          <h2 className="text-2xl font-bold">{mondayStr} – {sundayStr}</h2>
          <p className="text-sm text-muted-foreground">
            {totalWeekTasks} tasks · {completedWeekTasks} completed
          </p>
        </motion.div>

        {/* Week progress */}
        {totalWeekTasks > 0 && (
          <motion.div variants={item} className="mb-6 bg-white rounded-[20px] p-4 shadow-sm">
            <div className="flex justify-between items-center mb-2">
              <span className="text-sm font-semibold text-gray-900">Week Progress</span>
              <span className="text-sm font-bold text-[#D5583C]">{completedWeekTasks}/{totalWeekTasks}</span>
            </div>
            <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${totalWeekTasks > 0 ? (completedWeekTasks / totalWeekTasks) * 100 : 0}%` }}
                transition={{ duration: 0.8 }}
                className="h-full rounded-full bg-gradient-to-r from-[#D5583C] to-[#9BC184]"
              />
            </div>
          </motion.div>
        )}

        {/* Day cards */}
        <div className="space-y-4">
          {weekDates.map((date, i) => {
            const dateStr = toDateStr(date);
            const tasks = tasksByDate[dateStr] || [];
            const completed = tasks.filter(t => t.completed).length;
            const isToday = dateStr === todayStr;

            return (
              <motion.div
                key={dateStr}
                variants={item}
                whileTap={{ scale: 0.98 }}
                onClick={() => navigate(`/today`)}
                className={cn(
                  "rounded-[20px] p-5 shadow-sm text-white transition-shadow cursor-pointer",
                  isToday && "ring-2 ring-white/50 shadow-lg",
                )}
                style={{ backgroundColor: DAY_COLORS[i] }}
                role="article"
                aria-label={`${DAY_NAMES[i]} ${date.getDate()}`}
              >
                <div className="flex justify-between items-center mb-4">
                  <div>
                    <p className="text-sm opacity-80">{DAY_NAMES[i]}</p>
                    <p className="text-4xl font-black">{date.getDate()}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    {isToday && (
                      <span className="text-[10px] font-bold bg-white/25 px-2 py-1 rounded-full uppercase">Today</span>
                    )}
                    {tasks.length > 0 && completed === tasks.length && (
                      <div className="bg-white/20 rounded-full p-2">
                        <CheckCircle2 className="w-4 h-4" aria-label="All tasks completed" />
                      </div>
                    )}
                  </div>
                </div>

                {tasks.length > 0 ? (
                  <div className="space-y-2">
                    {tasks.map((task) => (
                      <div
                        key={task.id}
                        className={cn(
                          "flex items-center gap-2 p-2 rounded-lg",
                          task.completed ? "bg-white/20" : "bg-white/10",
                        )}
                      >
                        <div
                          className={cn(
                            "w-4 h-4 rounded-full border-2 flex-shrink-0",
                            task.completed ? "bg-white border-white" : "border-white/50",
                          )}
                          aria-hidden="true"
                        />
                        <p className={cn(
                          "text-sm flex-1 truncate",
                          task.completed && "line-through opacity-70",
                        )}>
                          {task.title}
                        </p>
                        {task.time && (
                          <span className="text-xs opacity-60 flex-shrink-0">{task.time}</span>
                        )}
                      </div>
                    ))}
                    <p className="text-xs opacity-70 mt-2">
                      {completed}/{tasks.length} completed
                    </p>
                  </div>
                ) : (
                  <p className="text-sm opacity-50">No tasks scheduled</p>
                )}
              </motion.div>
            );
          })}
        </div>
      </motion.div>
    </div>
  );
}
