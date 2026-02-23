import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Calendar, Clock, CheckCircle2, ChevronDown, ChevronUp,
  Loader2, Zap, Star, RefreshCw, Phone, Rocket,
} from "lucide-react";
import type { ExecutionPlan, DayPlan } from "../utils/api";

const DAY_COLORS = ["#D5583C", "#99A0CB", "#9BC184", "#E8A838", "#8B5CF6", "#EC4899", "#06B6D4"];

function DayCard({ day, index }: { day: DayPlan; index: number }) {
  const [open, setOpen] = useState(index === 0);
  const color = DAY_COLORS[index % DAY_COLORS.length];
  const today = new Date().toISOString().split("T")[0];
  const isToday = day.date === today;
  const dateObj = new Date(day.date + "T12:00:00");
  const weekday = dateObj.toLocaleDateString("en-US", { weekday: "short" });
  const monthDay = dateObj.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  const totalMin = day.tasks.reduce((s, t) => s + (t.minutes || 30), 0);

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.03 * index }}
    >
      <button onClick={() => setOpen(!open)} className="w-full text-left">
        <div
          className={`rounded-xl border-2 transition-all ${isToday ? "shadow-md" : ""}`}
          style={{
            borderColor: isToday ? color : color + "30",
            backgroundColor: isToday ? color + "08" : "white",
          }}
        >
          {/* Day header */}
          <div className="flex items-center justify-between p-3">
            <div className="flex items-center gap-2.5">
              <div
                className="w-10 h-10 rounded-xl flex flex-col items-center justify-center text-white"
                style={{ backgroundColor: color }}
              >
                <span className="text-[9px] font-bold uppercase leading-none">{weekday}</span>
                <span className="text-sm font-bold leading-none">{day.day}</span>
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="font-semibold text-sm text-gray-900">{day.theme}</span>
                  {isToday && (
                    <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full bg-[#D5583C] text-white uppercase">Today</span>
                  )}
                  {day.isReview && (
                    <RefreshCw className="w-3 h-3 text-[#8B5CF6]" />
                  )}
                  {day.isValidation && (
                    <Phone className="w-3 h-3 text-[#E8A838]" />
                  )}
                </div>
                <span className="text-[11px] text-gray-400">{monthDay} · {totalMin} min · {day.tasks.length} tasks</span>
              </div>
            </div>
            {open ? <ChevronUp className="w-4 h-4 text-gray-400" /> : <ChevronDown className="w-4 h-4 text-gray-400" />}
          </div>

          {/* Tasks */}
          <AnimatePresence>
            {open && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="overflow-hidden"
              >
                <div className="px-3 pb-3 space-y-2">
                  {day.tasks.map((task, ti) => {
                    const taskColors = ["#D5583C", "#99A0CB", "#9BC184"];
                    const tc = taskColors[ti % 3];
                    return (
                      <div
                        key={ti}
                        className="rounded-lg p-2.5 border"
                        style={{ borderColor: tc + "25", backgroundColor: tc + "06" }}
                      >
                        <div className="flex items-start gap-2">
                          <div
                            className="w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold text-white flex-shrink-0 mt-0.5"
                            style={{ backgroundColor: tc }}
                          >
                            {ti + 1}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-xs font-semibold text-gray-900 leading-tight">{task.title}</p>
                            <div className="flex items-center gap-2 mt-1">
                              <span className="flex items-center gap-0.5 text-[10px] text-gray-500">
                                <Clock className="w-2.5 h-2.5" />
                                {task.minutes} min
                              </span>
                              <span className="text-[10px] text-gray-400">→</span>
                              <span className="text-[10px] text-gray-600 italic truncate">{task.deliverable}</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </button>
    </motion.div>
  );
}

export function ExecutionPlanView({ plan, onAccept, accepting }: {
  plan: ExecutionPlan;
  onAccept: () => void;
  accepting: boolean;
}) {
  const totalMin = plan.days.reduce((s, d) => s + d.tasks.reduce((ss, t) => ss + (t.minutes || 30), 0), 0);
  const hours = Math.round(totalMin / 60);

  return (
    <div className="w-full space-y-5">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="text-center"
      >
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-[#FFEAE3] to-[#FFF3ED] mb-3">
          <Calendar className="w-4 h-4 text-[#D5583C]" />
          <span className="text-xs font-bold text-[#D5583C] uppercase tracking-wider">14-Day Execution Plan</span>
        </div>
        <h2 className="text-xl font-bold text-gray-900">Your Roadmap</h2>
        <p className="text-sm text-gray-500 mt-1">3 tasks per day · {plan.durationWeeks || 2} weeks · ~{hours}h total</p>
      </motion.div>

      {/* Stats bar */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="grid grid-cols-4 gap-2"
      >
        <div className="bg-[#D5583C]/5 rounded-xl p-2 text-center">
          <span className="text-lg font-bold text-[#D5583C]">{plan.days.length}</span>
          <span className="text-[9px] block text-gray-500 font-bold uppercase">Days</span>
        </div>
        <div className="bg-[#99A0CB]/10 rounded-xl p-2 text-center">
          <span className="text-lg font-bold text-[#99A0CB]">{plan.totalTasks || plan.days.length * 3}</span>
          <span className="text-[9px] block text-gray-500 font-bold uppercase">Tasks</span>
        </div>
        <div className="bg-[#9BC184]/10 rounded-xl p-2 text-center">
          <span className="text-lg font-bold text-[#9BC184]">3</span>
          <span className="text-[9px] block text-gray-500 font-bold uppercase">/Day Max</span>
        </div>
        <div className="bg-[#E8A838]/10 rounded-xl p-2 text-center">
          <span className="text-lg font-bold text-[#E8A838]">~{hours}h</span>
          <span className="text-[9px] block text-gray-500 font-bold uppercase">Total</span>
        </div>
      </motion.div>

      {/* Today's Start - highlight */}
      {plan.todayStart?.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="bg-gradient-to-br from-[#D5583C] to-[#C14A33] rounded-2xl p-4 text-white"
        >
          <div className="flex items-center gap-2 mb-3">
            <Rocket className="w-5 h-5" />
            <h3 className="font-bold text-sm">Start Right Now</h3>
          </div>
          <div className="space-y-2">
            {plan.todayStart.map((t, i) => (
              <div key={i} className="bg-white/15 rounded-xl p-2.5 flex items-start gap-2.5">
                <div className="w-6 h-6 rounded-full bg-white/25 flex items-center justify-center text-[10px] font-bold flex-shrink-0">
                  {i + 1}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold leading-tight">{t.title}</p>
                  <p className="text-[11px] text-white/70 mt-0.5">{t.minutes} min → {t.deliverable}</p>
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      )}

      {/* Week indicators */}
      <div className="flex items-center gap-2">
        <div className="h-px flex-1 bg-gray-200" />
        <span className="text-[10px] font-bold uppercase text-gray-400 tracking-wider">Week 1</span>
        <div className="h-px flex-1 bg-gray-200" />
      </div>

      {/* Day cards */}
      <div className="space-y-2">
        {plan.days.map((day, i) => (
          <div key={i}>
            {i === 7 && (
              <div className="flex items-center gap-2 my-3">
                <div className="h-px flex-1 bg-gray-200" />
                <span className="text-[10px] font-bold uppercase text-gray-400 tracking-wider">Week 2</span>
                <div className="h-px flex-1 bg-gray-200" />
              </div>
            )}
            <DayCard day={day} index={i} />
          </div>
        ))}
      </div>

      {/* Accept button */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="sticky bottom-0 pb-4 pt-2 bg-gradient-to-t from-white via-white to-transparent"
      >
        <button
          onClick={onAccept}
          disabled={accepting}
          className="w-full py-4 rounded-2xl bg-gradient-to-r from-[#D5583C] to-[#C14A33] text-white font-bold text-base shadow-[0_8px_24px_rgba(213,88,60,0.35)] hover:shadow-[0_12px_32px_rgba(213,88,60,0.45)] transition-all disabled:opacity-60 flex items-center justify-center gap-2"
        >
          {accepting ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              Scheduling your tasks...
            </>
          ) : (
            <>
              <CheckCircle2 className="w-5 h-5" />
              Add all {plan.totalTasks || plan.days.length * 3} tasks to my agenda
            </>
          )}
        </button>
        <p className="text-[11px] text-gray-400 text-center mt-2">
          {plan.days.length} days · 3 tasks/day · starts today
        </p>
      </motion.div>
    </div>
  );
}
