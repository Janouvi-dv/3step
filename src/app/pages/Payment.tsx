import { useState, type ReactNode } from "react";
import { motion } from "motion/react";
import { Loader2, Sparkles, Timer, Mic, TrendingUp } from "lucide-react";
import { useNavigate } from "react-router";
import { toast } from "sonner";

interface Feature {
  icon: ReactNode;
  bg: string;
  title: string;
  description: string;
  isNew: boolean;
}

const FEATURES: Feature[] = [
  {
    icon: <Sparkles className="w-7 h-7 text-[#D5583C]" />,
    bg: "bg-[#D5583C]/10",
    title: "AI Smart Planning",
    description: "Breaks any project into 3 focused daily steps.",
    isNew: false,
  },
  {
    icon: <Timer className="w-7 h-7 text-[#99A0CB]" />,
    bg: "bg-[#99A0CB]/10",
    title: "Focus Modes",
    description: "Guided timers that keep you in the zone.",
    isNew: false,
  },
  {
    icon: <Mic className="w-7 h-7 text-[#9BC184]" />,
    bg: "bg-[#9BC184]/10",
    title: "Voice Capture",
    description: "Speak your ideas, we'll turn them into tasks.",
    isNew: true,
  },
  {
    icon: <TrendingUp className="w-7 h-7 text-[#E8A838]" />,
    bg: "bg-[#E8A838]/10",
    title: "Progress Insights",
    description: "Track streaks, completion rates, and growth over time.",
    isNew: false,
  },
];

const containerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.1, delayChildren: 0.15 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  show: {
    opacity: 1,
    y: 0,
    transition: { type: "spring" as const, stiffness: 260, damping: 28 },
  },
};

export function Payment() {
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleContinue = async () => {
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      toast.success("Welcome to 3Step Premium!");
      navigate("/today", { replace: true });
    }, 1500);
  };

  const handleSkip = () => {
    navigate("/today", { replace: true });
  };

  return (
    <div className="relative min-h-screen flex flex-col bg-[#1C1C1E] text-[#F2F0ED]">
      <div className="absolute top-0 left-0 w-full h-[60%] bg-gradient-to-b from-[#D5583C]/8 via-[#99A0CB]/5 to-transparent pointer-events-none" />

      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="show"
        className="relative z-10 flex-1 flex flex-col w-full max-w-md mx-auto"
        style={{
          paddingTop: "calc(env(safe-area-inset-top) + 48px)",
          paddingBottom: "calc(env(safe-area-inset-bottom) + 12px)",
        }}
      >
        <motion.h1
          variants={itemVariants}
          className="text-[32px] font-bold tracking-tight text-center text-[#F2F0ED] px-8 mb-10"
        >
          Try it free
        </motion.h1>

        <div className="flex-1 px-6 space-y-2">
          {FEATURES.map((feature) => (
            <motion.div
              key={feature.title}
              variants={itemVariants}
              className="flex items-center gap-5 py-5 border-b border-white/[0.06] last:border-b-0"
            >
              <div className={`w-[60px] h-[60px] rounded-2xl ${feature.bg} flex items-center justify-center shrink-0`}>
                {feature.icon}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <p className="text-[16px] font-bold text-[#F2F0ED]">
                    {feature.title}
                  </p>
                  {feature.isNew && (
                    <span className="px-2 py-0.5 rounded-full bg-[#D5583C] text-[10px] font-black text-white tracking-wider uppercase">
                      New
                    </span>
                  )}
                </div>
                <p className="text-[14px] text-[#F2F0ED]/40 font-medium leading-snug">
                  {feature.description}
                </p>
              </div>
            </motion.div>
          ))}
        </div>

        <div className="mt-auto px-6 pt-6">
          <motion.p
            variants={itemVariants}
            className="text-center text-[15px] text-[#F2F0ED]/50 font-medium mb-5"
          >
            7 days free, then 29,99 $/year
          </motion.p>

          <motion.div variants={itemVariants} className="mb-3">
            <motion.button
              whileTap={{ scale: 0.97 }}
              onClick={handleContinue}
              disabled={loading}
              className="w-full h-[60px] rounded-full flex items-center justify-center transition-all touch-manipulation disabled:opacity-70 shadow-2xl relative overflow-hidden group bg-[#D5583C]"
              style={{
                boxShadow: "0 8px 32px rgba(213, 88, 60, 0.35)",
              }}
            >
              {loading ? (
                <Loader2 className="w-6 h-6 animate-spin text-white" />
              ) : (
                <span className="text-[20px] font-bold text-white tracking-tight">
                  Continue
                </span>
              )}
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
            </motion.button>
          </motion.div>

          <motion.p
            variants={itemVariants}
            className="text-center text-[13px] text-[#F2F0ED]/30 font-medium mb-5"
          >
            Cancel anytime.
          </motion.p>

          <motion.div
            variants={itemVariants}
            className="flex items-center justify-center gap-8 pb-2"
          >
            <button className="text-[13px] font-semibold text-[#F2F0ED]/30 hover:text-[#F2F0ED]/50 transition-colors touch-manipulation">
              Terms and Conditions
            </button>
            <button className="text-[13px] font-semibold text-[#F2F0ED]/30 hover:text-[#F2F0ED]/50 transition-colors touch-manipulation">
              Privacy Policy
            </button>
            <button
              onClick={handleSkip}
              className="text-[13px] font-semibold text-[#F2F0ED]/30 hover:text-[#F2F0ED]/50 transition-colors touch-manipulation"
            >
              Skip
            </button>
          </motion.div>
        </div>
      </motion.div>

      <div className="relative z-10 flex justify-center pb-2">
        <div className="w-[134px] h-[5px] rounded-full bg-white/10" />
      </div>
    </div>
  );
}
