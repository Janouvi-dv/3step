import { isDemoMode } from "../utils/demo";
import { Sparkles } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

export function DemoModeBanner() {
  if (!isDemoMode()) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="fixed top-0 left-0 right-0 z-[100] flex justify-center pointer-events-none"
        style={{ paddingTop: 'calc(env(safe-area-inset-top) + 4px)' }}
      >
        <div className="pointer-events-auto px-4 py-1.5 rounded-full bg-[#D5583C] text-white text-[11px] font-bold tracking-wide flex items-center gap-1.5 shadow-lg shadow-[#D5583C]/30">
          <Sparkles className="w-3 h-3" />
          DEMO MODE
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
