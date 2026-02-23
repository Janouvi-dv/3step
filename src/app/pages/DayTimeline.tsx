import { useMemo } from "react";
import { useNavigate } from "react-router";
import { Sparkles, Clock } from "lucide-react";
import { TopBar } from "../components/TopBar";
import { toast } from "sonner";
import { motion } from "motion/react";
import { useTasks } from "../hooks/useTasks";
import { cn } from "../components/ui/utils";

const TIME_SLOTS = Array.from({ length: 15 }, (_, i) => i + 7);
const TASK_COLORS_FALLBACK = ["#D5583C", "#99A0CB", "#9BC184"];

function timeToHour(timeStr?: string): number {
  if (!timeStr) return 9;
  const [h, m] = timeStr.split(":").map(Number);
  return h + (m || 0) / 60;
}

function durationToHours(dur?: string): number {
  if (!dur) return 0.5;
  const match = dur.match(/(\d+)/);
  const mins = match ? parseInt(match[1]) : 30;
  return Math.max(mins / 60, 0.25);
}

const container = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.03 } },
};
const item = {
  hidden: { opacity: 0, x: -16 },
  show: { opacity: 1, x: 0, transition: { type: "spring" as const, stiffness: 300, damping: 30 } },
};

export function DayTimeline() {
  const navigate = useNavigate();
  const { tasks: allTasks } = useTasks();

  const todayStr = useMemo(() => new Date().toISOString().split("T")[0], []);
  const todayTasks = useMemo(
    () => allTasks.filter(t => t.scheduledDate === todayStr),
    [allTasks, todayStr],
  );

  const blocks = useMemo(() => {
    return todayTasks.map((task, i) => ({
      id: task.id,
      start: timeToHour(task.time),
      duration: durationToHours(task.duration),
      title: task.title,
      color: task.color || TASK_COLORS_FALLBACK[i % 3],
      completed: task.completed,
      time: task.time,
      durationStr: task.duration,
    }));
  }, [todayTasks]);

  const today = new Date();
  const dateLabel = today.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" });

  const handleOptimize = () => {
    toast.success("AI optimized your day", {
      description: "Tasks rearranged for peak productivity",
    });
  };

  return (
    <div className="min-h-screen flex flex-col bg-background pb-20">
      <TopBar showBack title="Day Timeline" />

      <motion.div
        variants={container}
        initial="hidden"
        animate="show"
        className="px-6 py-4 flex-1"
      >
        <motion.div variants={item} className="mb-6">
          <h2 className="text-2xl font-bold">{dateLabel}</h2>
          <p className="text-sm text-muted-foreground">
            {todayTasks.length} task{todayTasks.length !== 1 ? "s" : ""} scheduled
          </p>
        </motion.div>

        {todayTasks.length > 0 && (
          <motion.button
            variants={item}
            whileTap={{ scale: 0.95 }}
            onClick={handleOptimize}
            className="w-full mb-6 px-6 py-3 rounded-full bg-gradient-to-r from-[#D5583C] to-[#99A0CB] text-white font-semibold shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 touch-manipulation"
          >
            <Sparkles className="w-4 h-4" />
            AI Optimize Day
          </motion.button>
        )}

        <div className="relative">
          {TIME_SLOTS.map((hour) => (
            <motion.div
              variants={item}
              key={hour}
              className="flex items-start mb-4 min-h-[60px]"
            >
              <div className="w-16 text-sm font-medium text-muted-foreground pt-1">
                {hour.toString().padStart(2, "0")}:00
              </div>

              <div className="flex-1 relative">
                <div className="absolute left-0 top-2 w-full h-px bg-gray-200" />

                {blocks
                  .filter((block) => Math.floor(block.start) === hour)
                  .map((block) => {
                    const topOffset = (block.start % 1) * 60;
                    const height = Math.max(block.duration * 60, 40);

                    return (
                      <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        whileTap={{ scale: 0.98 }}
                        key={block.id}
                        onClick={() => navigate(`/task/${block.id}`)}
                        className={cn(
                          "absolute left-4 right-0 rounded-2xl p-3 cursor-pointer hover:shadow-md transition-shadow text-white",
                          block.completed && "opacity-50",
                        )}
                        style={{
                          top: `${topOffset}px`,
                          minHeight: `${height}px`,
                          backgroundColor: block.color,
                        }}
                      >
                        <p className={cn(
                          "font-semibold text-sm line-clamp-2",
                          block.completed && "line-through",
                        )}>
                          {block.title}
                        </p>
                        <div className="flex items-center gap-2 mt-1">
                          <span className="flex items-center gap-1 text-[11px] text-white/70">
                            <Clock className="w-3 h-3" />
                            {block.time}
                          </span>
                          {block.durationStr && (
                            <span className="text-[11px] text-white/60">{block.durationStr}</span>
                          )}
                        </div>
                      </motion.div>
                    );
                  })}
              </div>
            </motion.div>
          ))}

          {blocks.length === 0 && (
            <motion.div variants={item} className="text-center py-12">
              <p className="text-muted-foreground mb-1 font-medium">No tasks today</p>
              <p className="text-sm text-muted-foreground">
                Create a plan to see your timeline
              </p>
            </motion.div>
          )}
        </div>
      </motion.div>
    </div>
  );
}
