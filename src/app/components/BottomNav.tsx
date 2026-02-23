import { Calendar, Home, BarChart3, Settings } from "lucide-react";
import { useNavigate, useLocation } from "react-router";
import { cn } from "./ui/utils";
import { motion } from "motion/react";

function Logo3StepIcon({ className, strokeWidth }: { className?: string; strokeWidth?: number }) {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect x="4" y="8" width="8" height="16" rx="2" fill="currentColor" />
      <rect x="14" y="4" width="8" height="24" rx="2" fill="currentColor" fillOpacity="0.9" />
      <rect x="24" y="10" width="4" height="12" rx="2" fill="currentColor" fillOpacity="0.7" />
    </svg>
  );
}

const NAV_ITEMS = [
  { icon: Home, label: "Today", path: "/today" },
  { icon: Calendar, label: "Calendar", path: "/month" },
  { icon: Logo3StepIcon, label: "AI", path: "/ai-chat", isLogo: true },
  { icon: BarChart3, label: "Progress", path: "/progress" },
  { icon: Settings, label: "Settings", path: "/settings" },
] as const;

export function BottomNav() {
  const navigate = useNavigate();
  const location = useLocation();

  return (
    <nav
      className="fixed bottom-0 left-0 right-0 z-50 flex justify-center pointer-events-none"
      style={{ paddingBottom: 'calc(env(safe-area-inset-bottom) + 12px)' }}
      role="navigation"
      aria-label="Main navigation"
    >
      <div className="pointer-events-auto w-full md:max-w-2xl px-4 md:px-8">
        <div className="bg-[#1C1C1E] backdrop-blur-xl border border-white/10 shadow-[0_8px_32px_rgba(0,0,0,0.3)] rounded-full p-1.5 flex justify-between items-center">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path || (item.path === "/today" && location.pathname === "/");
            const isLogo = "isLogo" in item && item.isLogo;

            return (
              <button
                key={item.path}
                type="button"
                onClick={() => navigate(item.path)}
                aria-label={item.label}
                aria-current={isActive ? "page" : undefined}
                className="relative flex flex-col items-center justify-center flex-1 h-14 min-h-[44px] rounded-full transition-all touch-manipulation"
              >
                {isActive && (
                  <motion.div
                    layoutId="nav-indicator"
                    className="absolute inset-1 bg-[#D5583C] rounded-full shadow-md"
                    transition={{ type: "spring", stiffness: 400, damping: 30 }}
                  />
                )}
                <div className="relative z-10 flex flex-col items-center gap-0.5">
                  {isLogo ? (
                    <div
                      className={cn(
                        "w-10 h-10 rounded-full flex items-center justify-center transition-all duration-200",
                        isActive
                          ? "bg-white/20 scale-110"
                          : "bg-gradient-to-br from-[#FFDCA8] via-[#D5583C] to-[#C14A33] shadow-sm"
                      )}
                    >
                      <Icon
                        className={cn(
                          "!w-[22px] !h-[22px] transition-colors duration-200",
                          isActive ? "text-white" : "text-white"
                        )}
                      />
                    </div>
                  ) : (
                    <Icon
                      className={cn(
                        "w-5 h-5 md:w-6 md:h-6 transition-colors duration-200",
                        isActive ? "text-white" : "text-gray-400"
                      )}
                      strokeWidth={isActive ? 2.5 : 2}
                    />
                  )}
                  {isActive && (
                    <motion.span
                      initial={{ opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="text-[9px] font-bold text-white leading-none mt-0.5"
                    >
                      {item.label}
                    </motion.span>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
