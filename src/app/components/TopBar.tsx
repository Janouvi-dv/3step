import { ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router";
import { Logo } from "./Logo";
import { motion } from "motion/react";

interface TopBarProps {
  showBack?: boolean;
  title?: string;
  onBackClick?: () => void;
}

export function TopBar({ showBack = false, title = "3Step", onBackClick }: TopBarProps) {
  const navigate = useNavigate();

  const handleBack = () => {
    if (onBackClick) {
      onBackClick();
    } else {
      navigate(-1);
    }
  };

  return (
    <header
      className="flex items-center justify-between px-4 md:px-6 py-3 md:py-4 bg-background relative z-10"
      style={{ paddingTop: 'calc(env(safe-area-inset-top) + 12px)' }}
    >
      <div className="w-11 flex items-center justify-start">
        {showBack && (
          <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={handleBack}
            aria-label="Go back"
            className="w-11 h-11 flex items-center justify-center -ml-2 hover:bg-gray-100 rounded-full transition-colors touch-manipulation"
          >
            <ArrowLeft className="w-5 h-5" />
          </motion.button>
        )}
      </div>

      <div className="flex-1 flex justify-center">
        {title === "3Step" ? (
          <Logo />
        ) : (
          <span className="font-bold text-base md:text-lg">{title}</span>
        )}
      </div>

      <div className="w-11 flex items-center justify-end" />
    </header>
  );
}
