import { useState } from "react";
import { useNavigate } from "react-router";
import { Coffee, ListChecks, RefreshCw, CalendarDays, Headphones, BellDot } from "lucide-react";
import { Switch } from "../components/ui/switch";
import { motion } from "motion/react";

const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.06 },
  },
};

const item = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 300, damping: 30 } },
};

const PERMISSION_OPTIONS = [
  { icon: Coffee, key: "morning" as const, label: "Morning planning reminder", sub: "Daily at 8:00 AM" },
  { icon: ListChecks, key: "taskReminders" as const, label: "Task reminders", sub: "Before each task" },
  { icon: RefreshCw, key: "followUp" as const, label: "Follow-up reminder", sub: "Evening review at 7:00 PM" },
  { icon: CalendarDays, key: "weeklyPlanning" as const, label: "Weekly planning reminder", sub: "Sundays at 10:00 AM" },
  { icon: Headphones, key: "voiceReminders" as const, label: "Voice reminders", sub: "Optional" },
] as const;

export function NotificationPermissions() {
  const navigate = useNavigate();
  const [permissions, setPermissions] = useState({
    morning: true,
    taskReminders: true,
    followUp: true,
    weeklyPlanning: false,
    voiceReminders: false,
  });

  const handleEnable = () => {
    navigate("/signup");
  };

  const togglePermission = (key: keyof typeof permissions) => {
    setPermissions((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <div
      className="min-h-screen flex flex-col items-center justify-center px-5 sm:px-8 bg-background"
      style={{ paddingTop: 'env(safe-area-inset-top)', paddingBottom: 'env(safe-area-inset-bottom)' }}
    >
      <motion.div
        variants={container}
        initial="hidden"
        animate="show"
        className="max-w-sm sm:max-w-md w-full"
      >
        <motion.div variants={item} className="flex justify-center mb-6 sm:mb-8">
          <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-[2rem] bg-white shadow-[0_8px_30px_rgb(0,0,0,0.04)] flex items-center justify-center relative border border-gray-100">
            <div className="absolute top-5 right-5 sm:top-6 sm:right-6 flex flex-col items-end gap-1.5">
              <div className="w-6 h-1.5 rounded-full bg-[#9BC184]" />
              <div className="w-4 h-1.5 rounded-full bg-[#348CA0]" />
              <div className="w-2 h-1.5 rounded-full bg-[#D5583C]" />
            </div>
            <BellDot className="w-9 h-9 sm:w-10 sm:h-10 text-gray-700" strokeWidth={1.5} />
          </div>
        </motion.div>

        <motion.h1 variants={item} className="text-2xl sm:text-3xl font-bold text-center mb-2 sm:mb-3">
          Activate reminders
        </motion.h1>
        <motion.p variants={item} className="text-center text-muted-foreground mb-6 sm:mb-8 text-base sm:text-[20px]">
          To stay consistent, 3Step will remind you before each task.
        </motion.p>

        <motion.div variants={item} className="bg-white rounded-[20px] shadow-sm p-5 sm:p-6 space-y-4 sm:space-y-5 mb-6 sm:mb-8">
          {PERMISSION_OPTIONS.map(({ icon: Icon, key, label, sub }) => (
            <div key={key} className="flex items-center justify-between min-h-[44px]">
              <div className="flex items-center gap-3 flex-1 mr-3">
                <Icon className="w-5 h-5 text-[#D5583C] flex-shrink-0" aria-hidden="true" />
                <div>
                  <p className="font-semibold text-sm sm:text-[17px]">{label}</p>
                  <p className="text-xs text-muted-foreground">{sub}</p>
                </div>
              </div>
              <Switch
                checked={permissions[key]}
                onCheckedChange={() => togglePermission(key)}
                aria-label={label}
              />
            </div>
          ))}
        </motion.div>

        <motion.button
          variants={item}
          whileTap={{ scale: 0.98 }}
          onClick={handleEnable}
          className="w-full px-8 py-4 rounded-full bg-gradient-to-r from-[#D5583C] to-[#D5583C]/80 text-white font-semibold shadow-lg hover:shadow-xl transition-all mb-3 text-base sm:text-[20px] min-h-[56px] touch-manipulation"
        >
          Enable Notifications
        </motion.button>
        <motion.button
          variants={item}
          onClick={() => navigate("/signup")}
          className="w-full px-8 py-3 rounded-full text-muted-foreground hover:text-foreground transition-colors text-sm min-h-[44px] touch-manipulation"
        >
          Not now (limited experience)
        </motion.button>
      </motion.div>
    </div>
  );
}
