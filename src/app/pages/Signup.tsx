import { useState } from "react";
import { useNavigate } from "react-router";
import { motion } from "motion/react";
import { User, Mail, Sparkles } from "lucide-react";
import { createUser } from "../components/AuthGuard";
import { toast } from "sonner";

const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.06 },
  },
};

const item = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { type: "spring" as const, stiffness: 300, damping: 30 } },
};

export function Signup() {
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [creating, setCreating] = useState(false);

  const handleCreate = async () => {
    if (!name.trim()) {
      toast.error("Please enter your name");
      return;
    }
    if (!email.trim() || !email.includes("@")) {
      toast.error("Please enter a valid email");
      return;
    }

    setCreating(true);
    try {
      createUser(name.trim(), email.trim().toLowerCase());
      toast.success(`Welcome, ${name.trim()}!`);
      navigate("/ai-chat", { replace: true });
    } catch {
      toast.error("Something went wrong");
    } finally {
      setCreating(false);
    }
  };

  return (
    <div
      className="min-h-screen flex flex-col items-center justify-center px-5 sm:px-8 bg-background"
      style={{ paddingTop: "env(safe-area-inset-top)", paddingBottom: "env(safe-area-inset-bottom)" }}
    >
      <motion.div
        variants={container}
        initial="hidden"
        animate="show"
        className="max-w-sm sm:max-w-md w-full"
      >
        <motion.div variants={item} className="flex justify-center mb-6 sm:mb-8">
          <div className="w-20 h-20 rounded-full bg-gradient-to-br from-[#D5583C] to-[#D5583C]/80 flex items-center justify-center shadow-lg shadow-[#D5583C]/20">
            <Sparkles className="w-10 h-10 text-white" />
          </div>
        </motion.div>

        <motion.h1 variants={item} className="text-2xl sm:text-3xl font-bold text-center mb-2 sm:mb-3">
          Create your account
        </motion.h1>
        <motion.p variants={item} className="text-center text-muted-foreground mb-6 sm:mb-8 text-base sm:text-[17px]">
          Tell us who you are to personalize your AI experience
        </motion.p>

        <motion.div variants={item} className="bg-white rounded-[20px] shadow-sm p-5 sm:p-6 space-y-5 mb-6 sm:mb-8">
          <div>
            <label htmlFor="user-name" className="block text-sm font-semibold text-gray-700 mb-2">
              Your name
            </label>
            <div className="relative">
              <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                id="user-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter your name"
                autoFocus
                className="w-full pl-12 pr-4 py-3.5 rounded-2xl bg-gray-50 border-2 border-gray-200 focus:border-[#D5583C] outline-none text-base transition-colors min-h-[48px]"
              />
            </div>
          </div>

          <div>
            <label htmlFor="user-email" className="block text-sm font-semibold text-gray-700 mb-2">
              Email address
            </label>
            <div className="relative">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                id="user-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleCreate()}
                placeholder="you@example.com"
                className="w-full pl-12 pr-4 py-3.5 rounded-2xl bg-gray-50 border-2 border-gray-200 focus:border-[#D5583C] outline-none text-base transition-colors min-h-[48px]"
              />
            </div>
          </div>
        </motion.div>

        <motion.button
          variants={item}
          whileTap={{ scale: 0.98 }}
          onClick={handleCreate}
          disabled={creating || !name.trim() || !email.trim()}
          className="w-full px-8 py-4 rounded-full bg-gradient-to-r from-[#D5583C] to-[#D5583C]/80 text-white font-semibold shadow-lg hover:shadow-xl transition-all mb-3 text-base sm:text-[20px] min-h-[56px] touch-manipulation disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
        >
          {creating ? (
            <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          ) : (
            <>
              <Sparkles className="w-5 h-5" />
              Create & Start Planning
            </>
          )}
        </motion.button>
      </motion.div>
    </div>
  );
}
