import { useState, useMemo } from "react";
import { useNavigate } from "react-router";
import { format, addMonths, subMonths, startOfMonth, endOfMonth, eachDayOfInterval, isSameMonth, isSameDay, startOfWeek, endOfWeek, isToday } from "date-fns";
import { ChevronLeft, ChevronRight, Clock, CheckCircle2, CalendarDays } from "lucide-react";
import { cn } from "../components/ui/utils";
import { motion, AnimatePresence } from "motion/react";
import { useTasks } from "../hooks/useTasks";

function toDateStr(d: Date) {
  return d.toISOString().split("T")[0];
}

const WEEK_DAYS = ["M", "T", "W", "T", "F", "S", "S"];
const TASK_COLORS_FALLBACK = ["#D5583C", "#99A0CB", "#9BC184"];

export function MonthView() {
  const navigate = useNavigate();
  const { tasks: allTasks, loading } = useTasks();
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(new Date());

  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(monthStart);
  const startDate = startOfWeek(monthStart, { weekStartsOn: 1 });
  const endDate = endOfWeek(monthEnd, { weekStartsOn: 1 });
  const calendarDays = eachDayOfInterval({ start: startDate, end: endDate });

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

  const selectedDateStr = toDateStr(selectedDate);
  const dayTasks = tasksByDate[selectedDateStr] || [];
  const completedCount = dayTasks.filter(t => t.completed).length;

  const handleGoToday = () => {
    const now = new Date();
    setCurrentMonth(now);
    setSelectedDate(now);
  };

  return (
    <div
      className="min-h-screen bg-background text-gray-900 pb-24"
      style={{ paddingTop: "env(safe-area-inset-top)" }}
    >
      {/* Big date header */}
      <div className="px-5 sm:px-8 pt-6 sm:pt-10 pb-4 sm:pb-8">
        <div className="flex justify-between items-start mb-2">
          <AnimatePresence mode="wait">
            <motion.div
              key={selectedDate.toString()}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
              className="flex flex-col"
            >
              <h1 className="text-[72px] sm:text-[100px] md:text-[120px] leading-none font-bold tracking-tighter -ml-1">
                {format(selectedDate, "d")}
              </h1>
            </motion.div>
          </AnimatePresence>

          <div className="text-right pt-3 sm:pt-4">
            <h2 className="text-[28px] sm:text-[36px] md:text-[40px] font-medium text-gray-400">
              {format(selectedDate, "E")}
            </h2>
            {dayTasks.length > 0 && (
              <p className="text-sm text-[#D5583C] font-semibold mt-1">
                {dayTasks.length} task{dayTasks.length > 1 ? "s" : ""} · {completedCount} done
              </p>
            )}
          </div>
        </div>

        <div className="flex justify-between items-end">
          <div>
            <h3 className="text-xl sm:text-[24px] md:text-[28px] font-bold uppercase tracking-wide">
              {format(currentMonth, "MMMM")}
            </h3>
            <p className="text-xl sm:text-[24px] md:text-[28px] font-light text-gray-500">
              {format(currentMonth, "yyyy")}
            </p>
          </div>

          <div className="flex gap-2 sm:gap-4 pb-2 items-center">
            {!isSameMonth(currentMonth, new Date()) && (
              <button
                onClick={handleGoToday}
                className="flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#FFEAE3] text-[#D5583C] text-xs font-bold touch-manipulation mr-1"
              >
                <CalendarDays className="w-3 h-3" />
                Today
              </button>
            )}
            <button
              onClick={() => setCurrentMonth(subMonths(currentMonth, 1))}
              aria-label="Previous month"
              className="w-11 h-11 flex items-center justify-center hover:bg-gray-200 rounded-full transition-colors touch-manipulation"
            >
              <ChevronLeft className="w-6 h-6 text-gray-400" />
            </button>
            <button
              onClick={() => setCurrentMonth(addMonths(currentMonth, 1))}
              aria-label="Next month"
              className="w-11 h-11 flex items-center justify-center hover:bg-gray-200 rounded-full transition-colors touch-manipulation"
            >
              <ChevronRight className="w-6 h-6 text-gray-400" />
            </button>
          </div>
        </div>
      </div>

      {/* Calendar grid */}
      <div className="px-4 sm:px-6 mb-6 sm:mb-8">
        <div className="grid grid-cols-7 gap-y-4 sm:gap-y-6 mb-3 sm:mb-4" role="grid" aria-label="Calendar">
          {WEEK_DAYS.map((day, i) => (
            <div key={i} className="text-center text-xs font-semibold text-gray-400" role="columnheader">
              {day}
            </div>
          ))}

          {calendarDays.map((day) => {
            const isSelected = isSameDay(day, selectedDate);
            const isCurrentMonth = isSameMonth(day, currentMonth);
            const isTodayDate = isToday(day);
            const dateStr = toDateStr(day);
            const tasks = tasksByDate[dateStr] || [];
            const hasTasks = tasks.length > 0;
            const allCompleted = hasTasks && tasks.every(t => t.completed);
            const hasIncomplete = hasTasks && tasks.some(t => !t.completed);

            return (
              <div key={day.toString()} className="flex justify-center">
                <motion.button
                  whileTap={{ scale: 0.9 }}
                  onClick={() => setSelectedDate(day)}
                  aria-label={format(day, "MMMM d, yyyy")}
                  aria-selected={isSelected}
                  className={cn(
                    "w-9 h-9 sm:w-10 sm:h-10 rounded-full flex items-center justify-center text-xs sm:text-sm font-medium transition-all relative touch-manipulation",
                    isSelected
                      ? "bg-[#D5583C] text-white shadow-lg shadow-[#D5583C]/30 scale-110 z-10"
                      : isTodayDate && !isSelected
                      ? "bg-[#D5583C]/15 text-[#D5583C] ring-2 ring-[#D5583C]/30 font-bold"
                      : hasTasks
                        ? "bg-[#1C1C1E] text-white"
                        : isCurrentMonth
                        ? "bg-[#D1D1D6]/60 text-gray-500 hover:bg-gray-300"
                        : "bg-transparent text-gray-300",
                    !isCurrentMonth && !isSelected && "opacity-30"
                  )}
                >
                  {format(day, "d")}
                  {/* Task indicators */}
                  {hasTasks && !isSelected && (
                    <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 flex gap-0.5">
                      {tasks.slice(0, 3).map((t, i) => (
                        <span
                          key={i}
                          className="w-1 h-1 rounded-full"
                          style={{ backgroundColor: t.completed ? "#9BC184" : (t.color || TASK_COLORS_FALLBACK[i]) }}
                        />
                      ))}
                    </span>
                  )}
                  {/* Completed ring */}
                  {allCompleted && !isSelected && (
                    <span className="absolute inset-0 rounded-full ring-2 ring-[#9BC184]/50" />
                  )}
                </motion.button>
              </div>
            );
          })}
        </div>
      </div>

      {/* Tasks for selected day */}
      <div className="px-4 sm:px-8">
        <div className="flex justify-between items-center mb-4 sm:mb-6">
          <h4 className="text-lg sm:text-xl font-bold text-gray-900">
            {isToday(selectedDate) ? "Today's Tasks" : `${format(selectedDate, "MMM d")} Tasks`}
          </h4>
          {dayTasks.length > 0 && (
            <span className="text-xs font-bold text-[#D5583C] bg-[#FFEAE3] px-2.5 py-1 rounded-full">
              {completedCount}/{dayTasks.length}
            </span>
          )}
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-12">
            <div className="w-8 h-8 border-4 border-[#D5583C]/20 border-t-[#D5583C] rounded-full animate-spin" />
          </div>
        ) : dayTasks.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-10"
          >
            <div className="w-16 h-16 rounded-full bg-gray-100 mx-auto mb-3 flex items-center justify-center">
              <CalendarDays className="w-7 h-7 text-gray-300" />
            </div>
            <p className="text-sm text-gray-400 font-medium">No tasks scheduled</p>
            <p className="text-xs text-gray-300 mt-1">{format(selectedDate, "EEEE, MMMM d")}</p>
          </motion.div>
        ) : (
          <AnimatePresence mode="wait">
            <motion.div
              key={selectedDateStr}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.2 }}
              className="space-y-3 sm:space-y-4"
            >
              {dayTasks.map((task, i) => (
                <motion.button
                  key={task.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.06 }}
                  onClick={() => navigate(`/task/${task.id}`)}
                  className={cn(
                    "w-full p-4 sm:p-5 rounded-[20px] sm:rounded-[24px] flex justify-between items-center shadow-sm text-white text-left transition-all hover:scale-[1.01]",
                    task.completed && "opacity-60",
                  )}
                  style={{ backgroundColor: task.color || TASK_COLORS_FALLBACK[i % 3] }}
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      {task.completed && (
                        <CheckCircle2 className="w-4 h-4 text-white/80 flex-shrink-0" />
                      )}
                      <p className={cn(
                        "font-bold text-white text-sm sm:text-base truncate",
                        task.completed && "line-through opacity-80",
                      )}>
                        {task.title}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      {task.time && (
                        <span className="flex items-center gap-1 text-xs sm:text-sm text-white/80">
                          <Clock className="w-3 h-3" />
                          {task.time}
                        </span>
                      )}
                      {task.duration && (
                        <span className="text-xs text-white/60">{task.duration}</span>
                      )}
                      {task.priority && (
                        <span className="text-[10px] font-bold bg-white/20 px-2 py-0.5 rounded-full uppercase">
                          {task.priority}
                        </span>
                      )}
                    </div>
                  </div>
                  <ChevronRight className="w-5 h-5 text-white/50 flex-shrink-0 ml-2" />
                </motion.button>
              ))}
            </motion.div>
          </AnimatePresence>
        )}
      </div>
    </div>
  );
}
