import { Bell, Moon, Calendar, Trash2, LogOut, Shield } from "lucide-react";
import { TopBar } from "../components/TopBar";
import { Switch } from "../components/ui/switch";
import { useState } from "react";
import { useNavigate } from "react-router";
import { motion, AnimatePresence } from "motion/react";
import { useAuth } from "../components/AuthGuard";
import { deleteAllData } from "../utils/api";
import { toast } from "sonner";

const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.06 },
  },
};

const item = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { type: "spring" as const, stiffness: 300, damping: 30 } },
};

export function Settings() {
  const navigate = useNavigate();
  const { user, signOut } = useAuth();
  const [settings, setSettings] = useState({
    notifications: true,
    morningReminder: true,
    taskReminders: true,
    followUpReminder: true,
    weeklyPlanning: false,
    darkMode: false,
    calendarSync: false,
  });

  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showSignOutModal, setShowSignOutModal] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteSuccess, setDeleteSuccess] = useState(false);

  const toggleSetting = (key: keyof typeof settings) => {
    setSettings((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleDeleteAllData = async () => {
    setIsDeleting(true);
    try {
      await deleteAllData();
      setDeleteSuccess(true);
      setTimeout(() => {
        setShowDeleteModal(false);
        setDeleteSuccess(false);
        setIsDeleting(false);
      }, 2000);
    } catch (error) {
      console.error("Error deleting all data:", error);
      toast.error("Failed to delete data. Please try again.");
      setIsDeleting(false);
    }
  };

  const handleSignOut = () => {
    signOut();
  };

  const userName = user?.user_metadata?.full_name || "User";
  const userEmail = user?.email || "";

  return (
    <div className="min-h-screen flex flex-col bg-background pb-20">
      <TopBar title="Settings" />

      <motion.div
        variants={container}
        initial="hidden"
        animate="show"
        className="px-4 sm:px-6 py-4 flex-1 overflow-y-auto max-w-2xl mx-auto w-full"
      >
        <motion.div variants={item} className="bg-white rounded-[20px] p-5 sm:p-6 shadow-sm mb-4 sm:mb-6">
          <div className="flex items-center gap-3 sm:gap-4 mb-4">
            <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-[#D5583C] flex items-center justify-center text-white text-xl sm:text-2xl font-bold flex-shrink-0">
              {userName.charAt(0).toUpperCase()}
            </div>
            <div>
              <h3 className="font-bold text-base sm:text-lg">{userName}</h3>
              <p className="text-sm text-muted-foreground">{userEmail}</p>
            </div>
          </div>
        </motion.div>

        <motion.div variants={item} className="bg-white rounded-[20px] p-5 sm:p-6 shadow-sm mb-4 sm:mb-6">
          <div className="flex items-center gap-2 mb-4">
            <Bell className="w-5 h-5 text-[#D5583C]" />
            <h3 className="font-semibold">Notifications</h3>
          </div>
          <div className="space-y-4">
            <div className="flex items-center justify-between min-h-[44px]">
              <div>
                <p className="text-sm font-medium">All Notifications</p>
                <p className="text-xs text-muted-foreground">Master toggle</p>
              </div>
              <Switch checked={settings.notifications} onCheckedChange={() => toggleSetting("notifications")} />
            </div>
            <AnimatePresence>
              {settings.notifications && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.25, ease: [0.25, 0.1, 0.25, 1] }}
                  className="space-y-4 overflow-hidden"
                >
                  {([
                    { key: "morningReminder" as const, label: "Morning Reminder", sub: "Daily at 8:00 AM" },
                    { key: "taskReminders" as const, label: "Task Reminders", sub: "Before each task" },
                    { key: "followUpReminder" as const, label: "Follow-up Reminder", sub: "Daily at 7:00 PM" },
                    { key: "weeklyPlanning" as const, label: "Weekly Planning", sub: "Sundays at 10:00 AM" },
                  ]).map(({ key, label, sub }) => (
                    <div key={key} className="flex items-center justify-between pl-4 min-h-[44px]">
                      <div>
                        <p className="text-sm font-medium">{label}</p>
                        <p className="text-xs text-muted-foreground">{sub}</p>
                      </div>
                      <Switch checked={settings[key]} onCheckedChange={() => toggleSetting(key)} />
                    </div>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>

        <motion.div variants={item} className="bg-white rounded-[20px] p-5 sm:p-6 shadow-sm mb-4 sm:mb-6">
          <div className="flex items-center gap-2 mb-4">
            <Moon className="w-5 h-5 text-[#D5583C]" />
            <h3 className="font-semibold">Quiet Hours</h3>
          </div>
          <div className="space-y-3">
            <div className="flex items-center justify-between min-h-[44px]">
              <label htmlFor="quiet-start" className="text-sm">Start time</label>
              <input id="quiet-start" type="time" defaultValue="22:00" className="px-3 py-2 rounded-lg bg-gray-50 border border-gray-200 text-sm min-h-[44px]" />
            </div>
            <div className="flex items-center justify-between min-h-[44px]">
              <label htmlFor="quiet-end" className="text-sm">End time</label>
              <input id="quiet-end" type="time" defaultValue="08:00" className="px-3 py-2 rounded-lg bg-gray-50 border border-gray-200 text-sm min-h-[44px]" />
            </div>
          </div>
        </motion.div>

        <motion.div variants={item} className="bg-white rounded-[20px] p-5 sm:p-6 shadow-sm mb-4 sm:mb-6">
          <div className="flex items-center gap-2 mb-4">
            <Calendar className="w-5 h-5 text-[#D5583C]" />
            <h3 className="font-semibold">Integrations</h3>
          </div>
          <div className="flex items-center justify-between min-h-[44px]">
            <div>
              <p className="text-sm font-medium">Calendar Sync</p>
              <p className="text-xs text-muted-foreground">Sync with Apple Calendar</p>
            </div>
            <Switch checked={settings.calendarSync} onCheckedChange={() => toggleSetting("calendarSync")} />
          </div>
        </motion.div>

        <motion.div variants={item} className="bg-white rounded-[20px] p-5 sm:p-6 shadow-sm mb-4 sm:mb-6">
          <div className="flex items-center gap-2 mb-4">
            <Shield className="w-5 h-5 text-[#D5583C]" />
            <h3 className="font-semibold">Privacy & Data</h3>
          </div>
          <p className="text-sm text-muted-foreground mb-4">
            Your data is encrypted and stored securely. We never share your personal information.
          </p>
          <button
            onClick={() => setShowDeleteModal(true)}
            className="flex items-center gap-2 text-sm text-[#D5583C] font-medium min-h-[44px] touch-manipulation"
          >
            <Trash2 className="w-4 h-4" />
            Delete all data
          </button>
        </motion.div>

        <motion.div variants={item} className="bg-white rounded-[20px] p-5 sm:p-6 shadow-sm">
          <button
            onClick={() => setShowSignOutModal(true)}
            className="flex items-center justify-center gap-2 text-sm text-muted-foreground font-medium w-full min-h-[44px] touch-manipulation"
          >
            <LogOut className="w-4 h-4" />
            Sign Out
          </button>
        </motion.div>
      </motion.div>

      <AnimatePresence>
        {showDeleteModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 px-4 sm:px-6"
            style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-title"
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              transition={{ duration: 0.2, ease: [0.25, 0.1, 0.25, 1] }}
              className="bg-white rounded-[24px] p-6 w-full max-w-sm shadow-2xl mb-4 sm:mb-0"
            >
              {!deleteSuccess ? (
                <>
                  <div className="flex justify-center mb-4">
                    <div className="w-16 h-16 rounded-full bg-[#D5583C]/10 flex items-center justify-center">
                      <Trash2 className="w-8 h-8 text-[#D5583C]" />
                    </div>
                  </div>
                  <h3 id="delete-title" className="text-xl font-bold text-center mb-2">Delete all data?</h3>
                  <p className="text-sm text-muted-foreground text-center mb-6">
                    This will permanently delete all your tasks, projects, and progress data. This action cannot be undone.
                  </p>
                  <div className="flex gap-3">
                    <button
                      onClick={() => setShowDeleteModal(false)}
                      disabled={isDeleting}
                      className="flex-1 py-3 rounded-[16px] bg-gray-100 text-gray-700 font-medium text-sm transition-colors hover:bg-gray-200 disabled:opacity-50 min-h-[48px]"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={handleDeleteAllData}
                      disabled={isDeleting}
                      className="flex-1 py-3 rounded-[16px] bg-[#D5583C] text-white font-medium text-sm transition-colors hover:bg-[#C14A33] disabled:opacity-50 min-h-[48px]"
                    >
                      {isDeleting ? "Deleting..." : "Delete All"}
                    </button>
                  </div>
                </>
              ) : (
                <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}>
                  <div className="flex justify-center mb-4">
                    <div className="w-16 h-16 rounded-full bg-[#9BC184]/10 flex items-center justify-center">
                      <svg className="w-8 h-8 text-[#9BC184]" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                    </div>
                  </div>
                  <h3 className="text-xl font-bold text-center mb-2">All data deleted</h3>
                  <p className="text-sm text-muted-foreground text-center">Your data has been successfully removed.</p>
                </motion.div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showSignOutModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 px-4 sm:px-6"
            style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
            role="dialog"
            aria-modal="true"
            aria-labelledby="signout-title"
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              transition={{ duration: 0.2, ease: [0.25, 0.1, 0.25, 1] }}
              className="bg-white rounded-[24px] p-6 w-full max-w-sm shadow-2xl mb-4 sm:mb-0"
            >
              <div className="flex justify-center mb-4">
                <div className="w-16 h-16 rounded-full bg-[#D5583C]/10 flex items-center justify-center">
                  <LogOut className="w-8 h-8 text-[#D5583C]" />
                </div>
              </div>
              <h3 id="signout-title" className="text-xl font-bold text-center mb-2">Sign Out?</h3>
              <p className="text-sm text-muted-foreground text-center mb-6">
                Are you sure you want to sign out?
              </p>
              <div className="flex gap-3">
                <button
                  onClick={() => setShowSignOutModal(false)}
                  className="flex-1 py-3 rounded-[16px] bg-gray-100 text-gray-700 font-medium text-sm transition-colors hover:bg-gray-200 min-h-[48px]"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSignOut}
                  className="flex-1 py-3 rounded-[16px] bg-[#D5583C] text-white font-medium text-sm transition-colors hover:bg-[#C14A33] min-h-[48px]"
                >
                  Sign Out
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
