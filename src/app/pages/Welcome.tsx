import { useState } from "react";
import { useNavigate } from "react-router";
import { motion } from "motion/react";
import { User, ArrowRight } from "lucide-react";
import { useAuth } from "../components/AuthGuard";

const container = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.08 } },
};

const item = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { type: "spring" as const, stiffness: 300, damping: 30 } },
};

export function Welcome() {
  const navigate = useNavigate();
  const { signIn } = useAuth();
  const [name, setName] = useState("");

  const handleStart = () => {
    if (!name.trim()) return;
    signIn(name.trim());
    setTimeout(() => navigate("/ai-chat", { replace: true }), 50);
  };

  return (
    <div
      className="min-h-screen flex flex-col relative overflow-hidden bg-[#1C1C1E]"
      style={{ paddingTop: "env(safe-area-inset-top)", paddingBottom: "env(safe-area-inset-bottom)" }}
    >
      <div className="absolute top-0 right-0 w-72 h-72 bg-gradient-to-bl from-[#D5583C]/20 to-transparent rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-64 h-64 bg-gradient-to-tr from-[#FFDCA8]/10 to-transparent rounded-full blur-3xl pointer-events-none" />

      <motion.div
        variants={container}
        initial="hidden"
        animate="show"
        className="relative z-10 flex-1 flex flex-col items-center justify-center px-6 sm:px-8"
      >
        <motion.div variants={item} className="mb-10">
          <div className="w-24 h-24 rounded-full bg-gradient-to-br from-[#FFDCA8] via-[#D5583C] to-[#C14A33] flex items-center justify-center shadow-[0_16px_60px_-12px_rgba(213,88,60,0.5)] relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-t from-black/10 to-transparent pointer-events-none" />
            <div className="absolute top-3 left-4 w-10 h-10 bg-white/20 blur-xl rounded-full pointer-events-none" />
            <svg width="48" height="48" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg" className="text-white drop-shadow-md relative z-10" aria-hidden="true">
              <rect x="4" y="8" width="8" height="16" rx="2" fill="currentColor" />
              <rect x="14" y="4" width="8" height="24" rx="2" fill="currentColor" fillOpacity="0.9" />
              <rect x="24" y="10" width="4" height="12" rx="2" fill="currentColor" fillOpacity="0.7" />
            </svg>
          </div>
        </motion.div>

        <motion.h1 variants={item} className="text-3xl sm:text-4xl font-bold text-white text-center mb-3 tracking-tight">
          Welcome to 3Step
        </motion.h1>
        <motion.p variants={item} className="text-base text-white/50 text-center mb-10 max-w-xs font-medium leading-relaxed">
          Daily execution without overwhelm.
          <br />
          Just tell us your name to get started.
        </motion.p>

        <motion.div variants={item} className="w-full max-w-sm">
          <div className="relative mb-6">
            <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-white/30" />
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleStart()}
              placeholder="Your first name"
              autoFocus
              className="w-full pl-12 pr-4 py-4 rounded-2xl bg-white/10 border-2 border-white/10 focus:border-[#D5583C] outline-none text-base text-white placeholder:text-white/30 transition-colors min-h-[56px]"
            />
          </div>

          <motion.button
            variants={item}
            whileTap={{ scale: 0.97 }}
            onClick={handleStart}
            disabled={!name.trim()}
            className="w-full h-[56px] rounded-full bg-gradient-to-r from-[#D5583C] to-[#D5583C]/80 text-white font-bold text-lg shadow-lg shadow-[#D5583C]/25 transition-all disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2 touch-manipulation"
          >
            Start Planning
            <ArrowRight className="w-5 h-5" />
          </motion.button>
        </motion.div>
      </motion.div>

      <div className="relative z-10 flex justify-center pb-4">
        <div className="w-[134px] h-[5px] rounded-full bg-white/10" />
      </div>
    </div>
  );
}
