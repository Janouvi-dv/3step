import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router";
import {
  Sparkles, Clock, Calendar, Zap, ChevronDown, ChevronUp,
  Loader2, Lightbulb, AlertTriangle, Shield, Rocket, CheckCircle2,
} from "lucide-react";
import { TopBar } from "../components/TopBar";
import { toast } from "sonner";
import { motion, AnimatePresence } from "motion/react";
import { getTask, aiSimplify, aiReschedule, updateTask, type AISolution, type AIObstacle } from "../utils/api";
import type { Task } from "../types";
import { cn } from "../components/ui/utils";

const EFFORT_COLORS: Record<string, { bg: string; text: string }> = {
  Low: { bg: "#F0F9EB", text: "#9BC184" },
  Medium: { bg: "#FFF8EB", text: "#E8A838" },
  High: { bg: "#FFEAE3", text: "#D5583C" },
};

export function TaskDetails() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [showSteps, setShowSteps] = useState(true);
  const [task, setTask] = useState<Task | null>(null);
  const [loading, setLoading] = useState(true);
  const [simplifying, setSimplifying] = useState(false);
  const [rescheduling, setRescheduling] = useState(false);

  const [solutions, setSolutions] = useState<AISolution[] | null>(null);
  const [obstacles, setObstacles] = useState<AIObstacle[] | null>(null);
  const [quickWin, setQuickWin] = useState<string | null>(null);
  const [showSolutions, setShowSolutions] = useState(false);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    getTask(id)
      .then((res) => setTask(res.task))
      .catch(() => setTask(null))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <TopBar showBack title="Task Details" />
        <div className="flex-1 flex items-center justify-center">
          <div className="w-8 h-8 border-4 border-[#D5583C]/20 border-t-[#D5583C] rounded-full animate-spin" />
        </div>
      </div>
    );
  }

  if (!task) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <TopBar showBack title="Task Details" />
        <div className="flex-1 flex items-center justify-center p-6">
          <p className="text-muted-foreground text-center">Task not found.</p>
        </div>
      </div>
    );
  }

  const taskColor = task.color || "#D5583C";
  const taskPriority = task.priority || "Medium";
  const taskDuration = task.duration || "30 min";
  const taskTime = task.time || "09:00";
  const taskSteps = task.steps || [];

  const handleSimplify = async () => {
    if (!id) return;
    setSimplifying(true);
    try {
      const result = await aiSimplify(id);
      setTask(result.task);
      setSolutions(result.solutions || []);
      setObstacles(result.obstacles || []);
      setQuickWin(result.quickWin || null);
      setShowSolutions(true);
      toast.success("AI analyzed your task!", { description: "Solutions and simplified steps ready." });
    } catch {
      toast.error("Failed to simplify task");
    } finally {
      setSimplifying(false);
    }
  };

  const handleReschedule = async () => {
    if (!id) return;
    setRescheduling(true);
    try {
      const result = await aiReschedule(id);
      toast.info("AI rescheduled", { description: result.message });
      navigate("/today");
    } catch {
      toast.error("Failed to reschedule");
    } finally {
      setRescheduling(false);
    }
  };

  const handleComplete = async () => {
    if (!id) return;
    try {
      await updateTask(id, { completed: true } as any);
      toast.success("Task completed!", { description: "Great job staying focused!" });
      navigate("/today");
    } catch {
      toast.error("Failed to complete");
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <TopBar showBack title="Task Details" />

      <div className="px-4 sm:px-6 py-4 flex-1 max-w-2xl mx-auto w-full overflow-y-auto">
        {/* Task card header */}
        <motion.div
          layoutId={`task-${id}`}
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: "spring", stiffness: 300, damping: 30 }}
          className="rounded-[24px] p-5 sm:p-6 shadow-lg text-white mb-5 sm:mb-6"
          style={{ backgroundColor: taskColor }}
        >
          <div className="flex items-start justify-between mb-4">
            <div className="flex-1">
              <span className="inline-block px-3 py-1 rounded-full text-xs font-semibold bg-white/20 mb-3">
                {taskPriority} Priority
              </span>
              <h2 className="text-xl sm:text-2xl font-bold mb-2">{task.title}</h2>
            </div>
          </div>
          <div className="flex gap-4 text-sm">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4" />
              <span>{taskDuration}</span>
            </div>
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4" />
              <span>{taskTime}</span>
            </div>
          </div>
        </motion.div>

        {/* Why it matters */}
        {task.whyItMatters && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.08 }}
            className="bg-white rounded-[20px] p-4 sm:p-5 shadow-sm mb-4 sm:mb-6"
          >
            <div className="flex items-center gap-2 mb-3">
              <Zap className="w-5 h-5 text-[#D5583C]" />
              <h3 className="font-semibold">Why it matters</h3>
            </div>
            <p className="text-sm text-muted-foreground leading-relaxed">{task.whyItMatters}</p>
          </motion.div>
        )}

        {/* Steps */}
        {taskSteps.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.16 }}
            className="bg-white rounded-[20px] p-4 sm:p-5 shadow-sm mb-4 sm:mb-6 overflow-hidden"
          >
            <button
              onClick={() => setShowSteps(!showSteps)}
              aria-expanded={showSteps}
              className="flex items-center justify-between w-full mb-3 min-h-[44px] touch-manipulation"
            >
              <h3 className="font-semibold">3 quick steps</h3>
              {showSteps ? <ChevronUp className="w-5 h-5 text-muted-foreground" /> : <ChevronDown className="w-5 h-5 text-muted-foreground" />}
            </button>
            <AnimatePresence>
              {showSteps && (
                <motion.ol
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.25, ease: [0.25, 0.1, 0.25, 1] }}
                  className="space-y-3"
                >
                  {taskSteps.map((step: string, idx: number) => (
                    <motion.li key={idx} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: idx * 0.08 }} className="flex gap-3">
                      <div className="w-6 h-6 rounded-full bg-[#D5583C] text-white flex items-center justify-center text-sm font-semibold flex-shrink-0">
                        {idx + 1}
                      </div>
                      <p className="text-sm text-muted-foreground pt-0.5">{step}</p>
                    </motion.li>
                  ))}
                </motion.ol>
              )}
            </AnimatePresence>
          </motion.div>
        )}

        {/* ── AI Solutions Panel ── */}
        <AnimatePresence>
          {showSolutions && solutions && (
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ type: "spring", stiffness: 200, damping: 25 }}
              className="mb-4 sm:mb-6 space-y-4"
            >
              {/* Quick Win */}
              {quickWin && (
                <div className="bg-gradient-to-br from-[#D5583C] to-[#C14A33] rounded-[20px] p-4 text-white">
                  <div className="flex items-center gap-2 mb-2">
                    <Rocket className="w-5 h-5" />
                    <h3 className="font-bold text-sm">Quick Win — Start Here</h3>
                  </div>
                  <p className="text-sm text-white/90 leading-relaxed">{quickWin}</p>
                </div>
              )}

              {/* Solutions table */}
              <div className="bg-white rounded-[20px] p-4 sm:p-5 shadow-sm">
                <div className="flex items-center gap-2 mb-4">
                  <div className="w-8 h-8 rounded-lg bg-[#FFEAE3] flex items-center justify-center">
                    <Lightbulb className="w-4 h-4 text-[#D5583C]" />
                  </div>
                  <div>
                    <h3 className="font-bold text-gray-900">AI Solutions</h3>
                    <p className="text-[10px] text-gray-400">Different approaches to get this done</p>
                  </div>
                </div>

                <div className="space-y-3">
                  {solutions.map((sol, i) => {
                    const effort = EFFORT_COLORS[sol.effort] || EFFORT_COLORS.Medium;
                    return (
                      <motion.div
                        key={i}
                        initial={{ opacity: 0, x: -16 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.1 * i }}
                        className="rounded-xl border border-gray-100 p-3.5"
                      >
                        <div className="flex items-start justify-between gap-2 mb-1.5">
                          <div className="flex items-center gap-2">
                            <div className="w-6 h-6 rounded-full bg-[#D5583C] text-white flex items-center justify-center text-[10px] font-bold flex-shrink-0">
                              {i + 1}
                            </div>
                            <h4 className="font-semibold text-sm text-gray-900">{sol.approach}</h4>
                          </div>
                        </div>
                        <p className="text-xs text-gray-600 leading-relaxed mb-2 ml-8">{sol.description}</p>
                        <div className="flex items-center gap-2 ml-8">
                          <span
                            className="text-[10px] font-bold px-2 py-0.5 rounded-full uppercase"
                            style={{ backgroundColor: effort.bg, color: effort.text }}
                          >
                            {sol.effort} effort
                          </span>
                          <span className="flex items-center gap-0.5 text-[10px] text-gray-400 font-medium">
                            <Clock className="w-2.5 h-2.5" />
                            {sol.timeNeeded}
                          </span>
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              </div>

              {/* Obstacles */}
              {obstacles && obstacles.length > 0 && (
                <div className="bg-white rounded-[20px] p-4 sm:p-5 shadow-sm">
                  <div className="flex items-center gap-2 mb-4">
                    <div className="w-8 h-8 rounded-lg bg-amber-50 flex items-center justify-center">
                      <AlertTriangle className="w-4 h-4 text-amber-500" />
                    </div>
                    <div>
                      <h3 className="font-bold text-gray-900">Potential Obstacles</h3>
                      <p className="text-[10px] text-gray-400">And how to overcome them</p>
                    </div>
                  </div>

                  <div className="space-y-2.5">
                    {obstacles.map((obs, i) => (
                      <motion.div
                        key={i}
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.3 + 0.08 * i }}
                        className="rounded-xl bg-gray-50 p-3"
                      >
                        <div className="flex items-start gap-2 mb-1.5">
                          <AlertTriangle className="w-3.5 h-3.5 text-amber-500 mt-0.5 flex-shrink-0" />
                          <p className="text-xs font-semibold text-gray-800">{obs.problem}</p>
                        </div>
                        <div className="flex items-start gap-2 ml-5">
                          <Shield className="w-3.5 h-3.5 text-green-500 mt-0.5 flex-shrink-0" />
                          <p className="text-xs text-green-700">{obs.fix}</p>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Action buttons */}
        <div className="space-y-3 pb-6">
          {!task.completed && (
            <motion.button
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              whileTap={{ scale: 0.98 }}
              onClick={handleComplete}
              className="w-full px-6 py-4 rounded-full bg-[#9BC184] text-white font-semibold shadow-lg hover:shadow-xl transition-all flex items-center justify-center gap-2 min-h-[56px] touch-manipulation"
            >
              <CheckCircle2 className="w-5 h-5" />
              Mark as Done
            </motion.button>
          )}
          <motion.button
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.24 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleSimplify}
            disabled={simplifying}
            className={cn(
              "w-full px-6 py-4 rounded-full font-semibold shadow-lg hover:shadow-xl transition-all flex items-center justify-center gap-2 min-h-[56px] touch-manipulation disabled:opacity-60",
              showSolutions
                ? "bg-white border-2 border-[#D5583C] text-[#D5583C]"
                : "bg-gradient-to-r from-[#D5583C] to-[#99A0CB] text-white",
            )}
          >
            {simplifying ? <Loader2 className="w-5 h-5 animate-spin" /> : <Sparkles className="w-5 h-5" />}
            {simplifying ? "AI is analyzing..." : showSolutions ? "Regenerate AI Solutions" : "Simplify with AI"}
          </motion.button>
          <motion.button
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleReschedule}
            disabled={rescheduling}
            className="w-full px-6 py-4 rounded-full bg-white border-2 border-gray-200 text-foreground font-semibold hover:bg-gray-50 transition-all flex items-center justify-center gap-2 min-h-[56px] touch-manipulation disabled:opacity-60"
          >
            {rescheduling ? <Loader2 className="w-5 h-5 animate-spin" /> : <Calendar className="w-5 h-5" />}
            {rescheduling ? "AI is rescheduling..." : "AI Reschedule"}
          </motion.button>
        </div>
      </div>
    </div>
  );
}
