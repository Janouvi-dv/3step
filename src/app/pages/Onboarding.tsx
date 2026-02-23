import { useState } from "react";
import { useNavigate } from "react-router";
import { motion, AnimatePresence } from "motion/react";
import { ChevronRight } from "lucide-react";
import { Logo } from "../components/Logo";

const SCREENS = [
  {
    title: "3Step",
    subtitle: "Daily execution without overwhelm",
    description: "Focus on what matters. Get things done. Stay consistent.",
  },
  {
    title: "AI-Powered Planning",
    subtitle: "Describe your project \u2192 AI generates 3 steps daily",
    description: "No more endless to-do lists. Just 3 focused tasks per day.",
  },
  {
    title: "Stay Consistent",
    subtitle: "Enable reminders to stay on track",
    description: "Smart notifications that help you build momentum without stress.",
  },
] as const;

export function Onboarding() {
  const [currentScreen, setCurrentScreen] = useState(0);
  const navigate = useNavigate();

  const handleNext = () => {
    if (currentScreen < SCREENS.length - 1) {
      setCurrentScreen(currentScreen + 1);
    } else {
      navigate("/permissions");
    }
  };

  const screen = SCREENS[currentScreen];

  return (
    <div
      className="min-h-screen flex flex-col items-center justify-center px-6 sm:px-8 bg-background relative overflow-hidden"
      style={{ paddingTop: 'env(safe-area-inset-top)', paddingBottom: 'env(safe-area-inset-bottom)' }}
    >
      <AnimatePresence mode="wait">
        <motion.div
          key={currentScreen}
          initial={{ opacity: 0, x: 40 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -40 }}
          transition={{ duration: 0.35, ease: [0.25, 0.1, 0.25, 1] }}
          className="text-center max-w-sm sm:max-w-md w-full"
        >
          <motion.div
            initial={{ scale: 0.85, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: "spring", stiffness: 200, damping: 20, delay: 0.05 }}
            className="mb-10 sm:mb-12 flex justify-center"
          >
            <Logo className="h-28 sm:h-32 w-auto" />
          </motion.div>

          <motion.h2
            initial={{ y: 16, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.12, duration: 0.4, ease: [0.25, 0.1, 0.25, 1] }}
            className="font-bold mb-3 sm:mb-4 text-foreground/80 text-xl sm:text-[24px]"
          >
            {screen.subtitle}
          </motion.h2>
          <motion.p
            initial={{ y: 16, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.2, duration: 0.4, ease: [0.25, 0.1, 0.25, 1] }}
            className="text-muted-foreground leading-relaxed text-base sm:text-[17px]"
          >
            {screen.description}
          </motion.p>
        </motion.div>
      </AnimatePresence>

      <div className="flex gap-2 mt-12 sm:mt-16 mb-6 sm:mb-8" role="tablist" aria-label="Onboarding progress">
        {SCREENS.map((_, index) => (
          <motion.div
            key={index}
            role="tab"
            aria-selected={index === currentScreen}
            animate={{
              width: index === currentScreen ? 32 : 8,
              backgroundColor: index === currentScreen ? "#D5583C" : "#D1D5DB"
            }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
            className="h-2 rounded-full"
          />
        ))}
      </div>

      <motion.button
        whileTap={{ scale: 0.95 }}
        onClick={handleNext}
        className="flex items-center gap-2 rounded-full bg-gradient-to-r from-[#D5583C] to-[#D5583C]/80 text-white font-semibold shadow-lg hover:shadow-xl transition-all text-lg sm:text-[20px] px-8 sm:px-10 py-3 sm:py-3.5 min-h-[52px] touch-manipulation"
      >
        <span>{currentScreen === SCREENS.length - 1 ? "Get Started" : "Next"}</span>
        <ChevronRight className="w-5 h-5" />
      </motion.button>

      <AnimatePresence>
        {currentScreen < SCREENS.length - 1 && (
          <motion.button
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => navigate("/permissions")}
            className="mt-4 text-muted-foreground hover:text-foreground transition-colors text-base sm:text-lg min-h-[44px] px-4 touch-manipulation"
          >
            Skip
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  );
}
