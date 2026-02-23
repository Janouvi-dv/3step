import { useState } from "react";
import { useNavigate } from "react-router";
import { motion } from "motion/react";
import { Loader2, Mail, Info, Play } from "lucide-react";
import { Logo } from "../components/Logo";
import { toast } from "sonner";

export function Login() {
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSignIn = () => {
    navigate("/signup");
  };

  const handleDemo = () => {
    setLoading(true);
    toast.success("Demo mode activated!", {
      description: "Exploring 3Step with sample data",
    });
    setTimeout(() => {
      navigate("/signup");
    }, 600);
  };

  const handleSignUp = () => {
    navigate("/signup");
  };

  return (
    <div className="min-h-screen flex flex-col relative overflow-hidden bg-[#1C1C1E] text-[#F2F0ED]">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.4 }}
        className="relative z-10 flex items-center justify-between px-6 pt-12 pb-4"
      >
        <div className="w-10" />
        <Logo className="h-10 w-auto" />
        <div className="w-10" />
      </motion.div>

      <div
        className="relative z-10 flex-1 flex flex-col justify-center px-8 md:max-w-md md:mx-auto md:w-full"
        style={{
          paddingBottom: "calc(env(safe-area-inset-bottom) + 32px)",
        }}
      >
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.25, 0.1, 0.25, 1] }}
          className="mb-12 text-center"
        >
          <h1 className="text-[34px] font-bold tracking-tight text-[#F2F0ED] mb-3">
            Welcome back
          </h1>
          <p className="text-lg text-[#F2F0ED]/50 font-medium">
            Sign in to continue<br />your practice
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.15, ease: [0.25, 0.1, 0.25, 1] }}
          className="space-y-4 mb-10"
        >
          <button
            onClick={handleSignIn}
            disabled={loading}
            aria-label="Sign in with Apple"
            className="w-full h-16 rounded-[32px] bg-[#F2F0ED] flex items-center justify-center gap-3 px-8 transition-all active:scale-[0.98] disabled:opacity-50"
          >
            <svg width="18" height="22" viewBox="0 0 17 20" fill="none" aria-hidden="true">
              <path d="M13.284 10.517c-.02-2.075 1.694-3.073 1.771-3.12-0.964-1.41-2.465-1.604-2.998-1.625-1.276-.13-2.49.752-3.138.752-.647 0-1.647-.733-2.707-.713-1.393.02-2.677.81-3.393 2.058-1.447 2.51-.37 6.23 1.04 8.268.689.997 1.51 2.117 2.589 2.076 1.039-.041 1.432-.672 2.688-.672 1.256 0 1.609.672 2.703.651 1.119-.02 1.827-1.016 2.511-2.016.792-1.156 1.118-2.275 1.138-2.334-.025-.011-2.183-.838-2.204-3.325zM11.19 4.069c.572-.694.958-1.657.852-2.617-.824.034-1.822.549-2.413 1.242-.53.613-.994 1.592-.869 2.531.92.072 1.858-.467 2.43-1.156z" fill="#1C1C1E"/>
            </svg>
            <span className="text-[17px] font-bold text-[#1C1C1E] flex-1 text-center pr-4">
              Apple sign in &rarr;
            </span>
          </button>

          <button
            onClick={handleSignIn}
            disabled={loading}
            aria-label="Sign in with email"
            className="w-full h-16 rounded-[32px] border-2 border-white/10 flex items-center justify-center gap-3 px-8 transition-all active:scale-[0.98] hover:bg-white/5 disabled:opacity-50"
          >
            <Mail className="w-5 h-5 text-[#F2F0ED]/70" />
            <span className="text-[17px] font-bold text-[#F2F0ED] flex-1 text-center pr-4">
              Email sign in &rarr;
            </span>
          </button>

          <button
            onClick={handleDemo}
            disabled={loading}
            className="w-full h-16 rounded-[32px] bg-gradient-to-r from-[#D5583C] to-[#D5583C]/80 flex items-center justify-center gap-3 px-8 transition-all active:scale-[0.98] disabled:opacity-50 shadow-lg shadow-[#D5583C]/20"
          >
            <Play className="w-5 h-5 text-white" fill="white" />
            <span className="text-[17px] font-bold text-white flex-1 text-center pr-4">
              {loading ? <Loader2 className="w-5 h-5 animate-spin mx-auto" /> : "Try Demo \u2192"}
            </span>
          </button>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.4, delay: 0.4 }}
          className="flex items-center justify-center gap-4"
        >
          <span className="text-[15px] text-[#F2F0ED]/30 font-semibold">Need an account?</span>
          <button
            onClick={handleSignUp}
            className="text-[15px] text-[#F2F0ED]/70 font-bold underline underline-offset-4 transition-colors hover:text-[#F2F0ED]"
          >
            Sign up &rarr;
          </button>
          <button
            aria-label="More information"
            className="w-8 h-8 flex items-center justify-center rounded-full border border-white/10 ml-2 hover:bg-white/5 transition-colors"
          >
            <Info className="w-4 h-4 text-[#F2F0ED]/30" />
          </button>
        </motion.div>
      </div>

      <div className="relative z-10 flex justify-center pb-3">
        <div className="w-[134px] h-[5px] rounded-full bg-white/10" />
      </div>
    </div>
  );
}
