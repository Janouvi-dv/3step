import { useState, useEffect } from "react";
import { TrendingUp, Target, Clock, Flame, Loader2 } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Cell } from "recharts";
import { motion } from "motion/react";
import { getStats, getAIInsights } from "../utils/api";
import { useAuth } from "../components/AuthGuard";

const CHART_COLORS = ["#D5583C", "#99A0CB", "#9BC184", "#885053", "#4D4D4E", "#CAC64F", "#348CA0"];

const container = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.06 } },
};
const item = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 300, damping: 30 } },
};

interface Stats {
  total: number;
  completed: number;
  todayTotal: number;
  todayDone: number;
  streak: number;
  completionRate: number;
}

export function Progress() {
  const { user } = useAuth();
  const [stats, setStats] = useState<Stats | null>(null);
  const [insights, setInsights] = useState<{ insights: string[]; weekSummary: string } | null>(null);
  const [loadingInsights, setLoadingInsights] = useState(false);

  useEffect(() => {
    getStats().then(setStats).catch(() => {});
    setLoadingInsights(true);
    getAIInsights().then(setInsights).catch(() => {}).finally(() => setLoadingInsights(false));
  }, []);

  const streak = stats?.streak ?? 0;
  const completedTotal = stats?.completed ?? 0;
  const rescheduled = Math.max(0, (stats?.total ?? 0) - completedTotal);
  const completionRate = stats?.completionRate ?? 0;
  const todayDone = stats?.todayDone ?? 0;
  const todayTotal = stats?.todayTotal ?? 0;

  const weekData = [
    { day: "Mon", completion: todayDone > 0 ? 100 : 0, tasks: todayTotal },
    { day: "Tue", completion: completionRate > 50 ? 67 : 0, tasks: 3 },
    { day: "Wed", completion: 0, tasks: 3 },
    { day: "Thu", completion: 0, tasks: 3 },
    { day: "Fri", completion: 0, tasks: 3 },
    { day: "Sat", completion: 0, tasks: 0 },
    { day: "Sun", completion: 0, tasks: 0 },
  ];

  return (
    <div className="min-h-screen bg-background" style={{ paddingTop: "env(safe-area-inset-top)" }}>
      <motion.div variants={container} initial="hidden" animate="show" className="px-4 sm:px-6 py-4 sm:py-6">
        <motion.div variants={item} className="flex justify-between items-center mb-6 sm:mb-8">
          <div>
            <h1 className="text-2xl sm:text-[28px] font-bold text-gray-900">Your Progress</h1>
          </div>
          <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-[#D5583C] flex items-center justify-center text-white font-bold text-lg shadow-sm flex-shrink-0">
            {user?.user_metadata?.full_name?.charAt(0)?.toUpperCase() || "?"}
          </div>
        </motion.div>

        <div className="md:grid md:grid-cols-2 md:gap-6">
          <div className="mb-6 sm:mb-8 md:mb-0 space-y-5 sm:space-y-6">
            {/* Streak card */}
            <motion.div variants={item} className="bg-[#1C1C1E] rounded-[28px] sm:rounded-[32px] p-5 sm:p-6 text-white shadow-sm relative overflow-hidden">
              <motion.div initial={{ opacity: 0, scale: 0.5 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.3, type: "spring" }} className="absolute -right-4 -top-4 w-32 h-32 bg-white/5 rounded-full blur-2xl" />
              <div className="flex items-start justify-between mb-4 relative z-10">
                <div>
                  <p className="text-sm opacity-80 mb-1 font-medium">Current Streak</p>
                  <p className="text-4xl sm:text-5xl font-black">{streak}</p>
                  <p className="text-sm opacity-80 mt-1 font-medium">{streak === 1 ? "day" : "days"} consistent</p>
                </div>
                <motion.div animate={{ scale: [1, 1.1, 1] }} transition={{ duration: 2, repeat: Infinity, repeatType: "reverse" }} className="w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-white/10 flex items-center justify-center">
                  <Flame className="w-7 h-7 sm:w-8 sm:h-8 text-[#D5583C]" fill="#D5583C" />
                </motion.div>
              </div>
              <p className="text-sm opacity-90 relative z-10 font-medium">
                {streak > 0 ? `You've completed at least 1 task every day for ${streak} day${streak > 1 ? "s" : ""}!` : "Complete a task today to start your streak!"}
              </p>
            </motion.div>

            {/* Stats grid */}
            <motion.div variants={item} className="grid grid-cols-2 gap-3 sm:gap-4">
              <div className="bg-white rounded-[20px] p-4 sm:p-5 shadow-sm">
                <div className="flex items-center gap-2 mb-2 sm:mb-3">
                  <Target className="w-5 h-5 text-[#D5583C]" />
                  <h4 className="text-sm font-bold text-gray-900">Completed</h4>
                </div>
                <p className="text-3xl font-bold text-gray-900">{completedTotal}</p>
                <p className="text-xs text-muted-foreground mt-1 font-medium">tasks total</p>
              </div>
              <div className="bg-white rounded-[20px] p-4 sm:p-5 shadow-sm">
                <div className="flex items-center gap-2 mb-2 sm:mb-3">
                  <Clock className="w-5 h-5 text-[#D5583C]" />
                  <h4 className="text-sm font-bold text-gray-900">Pending</h4>
                </div>
                <p className="text-3xl font-bold text-gray-900">{rescheduled}</p>
                <p className="text-xs text-muted-foreground mt-1 font-medium">remaining</p>
              </div>
            </motion.div>

            {/* AI Insights */}
            <motion.div variants={item} className="bg-gradient-to-br from-[#D5583C]/5 to-[#99A0CB]/5 rounded-[20px] p-5 sm:p-6 shadow-sm border border-[#D5583C]/10">
              <div className="flex items-center gap-2 mb-4">
                <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-[#FFDCA8] via-[#D5583C] to-[#C14A33] flex items-center justify-center shadow-sm">
                  <svg width="14" height="14" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg" className="text-white" aria-hidden="true">
                    <rect x="4" y="8" width="8" height="16" rx="2" fill="currentColor" />
                    <rect x="14" y="4" width="8" height="24" rx="2" fill="currentColor" fillOpacity="0.9" />
                    <rect x="24" y="10" width="4" height="12" rx="2" fill="currentColor" fillOpacity="0.7" />
                  </svg>
                </div>
                <h3 className="font-bold text-gray-900">AI Insights</h3>
              </div>
              {loadingInsights ? (
                <div className="flex items-center gap-3 py-2">
                  <Loader2 className="w-4 h-4 animate-spin text-[#D5583C]" />
                  <p className="text-sm text-muted-foreground">Analyzing your patterns...</p>
                </div>
              ) : insights ? (
                <div className="space-y-3">
                  {insights.insights.map((insight, i) => (
                    <motion.div key={i} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.1 }} className="flex gap-3">
                      <div className="w-6 h-6 rounded-full bg-[#D5583C]/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                        <span className="text-xs font-bold text-[#D5583C]">{i + 1}</span>
                      </div>
                      <p className="text-sm text-gray-700 leading-relaxed">{insight}</p>
                    </motion.div>
                  ))}
                  {insights.weekSummary && <p className="text-xs text-muted-foreground pt-2 border-t border-gray-100 font-medium">{insights.weekSummary}</p>}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">No insights available yet.</p>
              )}
            </motion.div>
          </div>

          <div className="space-y-5 sm:space-y-6">
            {/* Chart */}
            <motion.div variants={item} className="bg-white rounded-[20px] p-5 sm:p-6 shadow-sm">
              <div className="flex items-center gap-2 mb-4">
                <TrendingUp className="w-5 h-5 text-[#D5583C]" />
                <h3 className="font-bold text-gray-900">This Week</h3>
              </div>
              <div className="h-40 sm:h-48 mb-4">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={weekData}>
                    <XAxis dataKey="day" stroke="#9CA3AF" fontSize={12} tickLine={false} axisLine={false} dy={10} />
                    <YAxis stroke="#9CA3AF" fontSize={12} tickLine={false} axisLine={false} />
                    <Bar dataKey="completion" radius={[8, 8, 0, 0]} animationDuration={1200} barSize={32}>
                      {weekData.map((_, index) => (
                        <Cell key={`cell-${index}`} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <div className="grid grid-cols-2 gap-4 pt-2 border-t border-gray-100">
                <div>
                  <p className="text-xs sm:text-sm text-muted-foreground font-medium mb-1">Completion Rate</p>
                  <motion.p initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.5, type: "spring" }} className="text-2xl font-bold text-[#9BC184]">
                    {completionRate}%
                  </motion.p>
                </div>
                <div>
                  <p className="text-xs sm:text-sm text-muted-foreground font-medium mb-1">Tasks Done</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {completedTotal}/{stats?.total ?? 0}
                  </p>
                </div>
              </div>
            </motion.div>

            {/* Today summary */}
            <motion.div variants={item} className="bg-white rounded-[20px] p-5 sm:p-6 shadow-sm">
              <h3 className="font-bold mb-4 text-gray-900">Today</h3>
              <div className="flex items-center justify-between mb-3">
                <span className="text-sm text-muted-foreground font-medium">Tasks completed</span>
                <span className="font-bold text-[#9BC184]">
                  {todayDone}/{todayTotal}
                </span>
              </div>
              <div className="h-2.5 bg-gray-100 rounded-full overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: todayTotal > 0 ? `${(todayDone / todayTotal) * 100}%` : "0%" }}
                  transition={{ duration: 0.8, delay: 0.3, ease: [0.25, 0.1, 0.25, 1] }}
                  className="h-full rounded-full bg-gradient-to-r from-[#D5583C] to-[#9BC184]"
                />
              </div>
              {todayDone === todayTotal && todayTotal > 0 && (
                <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }} className="text-sm text-[#9BC184] font-semibold mt-3">
                  Perfect day! All tasks completed.
                </motion.p>
              )}
            </motion.div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
