import { cn } from "./ui/utils";
import { motion } from "motion/react";

interface PillProps {
  children: React.ReactNode;
  active?: boolean;
  onClick?: () => void;
  className?: string;
}

export function Pill({ children, active = false, onClick, className }: PillProps) {
  return (
    <motion.button
      whileTap={{ scale: 0.95 }}
      onClick={onClick}
      className={cn(
        "px-4 py-2 rounded-full text-sm font-semibold transition-all whitespace-nowrap relative",
        active 
          ? "bg-foreground text-background" 
          : "bg-white text-foreground hover:bg-gray-100",
        className
      )}
    >
      {children}
    </motion.button>
  );
}
