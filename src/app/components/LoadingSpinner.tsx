import { motion } from "motion/react";

export function LoadingSpinner() {
  return (
    <div className="flex items-center justify-center" role="status" aria-label="Loading">
      <motion.div
        className="w-8 h-8 border-4 border-[#D5583C]/20 border-t-[#D5583C] rounded-full"
        animate={{ rotate: 360 }}
        transition={{
          duration: 1,
          repeat: Infinity,
          ease: "linear",
        }}
      />
    </div>
  );
}
