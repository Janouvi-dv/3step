import { useNavigate } from "react-router";
import { Home } from "lucide-react";
import { motion } from "motion/react";

export function NotFound() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.25, 0.1, 0.25, 1] }}
        className="text-center max-w-md"
      >
        <div className="text-8xl font-black mb-4 bg-gradient-to-r from-[#D5583C] via-[#99A0CB] to-[#9BC184] bg-clip-text text-transparent">
          404
        </div>
        <h1 className="text-2xl font-bold mb-2">Page not found</h1>
        <p className="text-muted-foreground mb-6">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <button
          onClick={() => navigate("/today")}
          className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-gradient-to-r from-[#D5583C] to-[#99A0CB] text-white font-semibold hover:shadow-lg transition-all min-h-[48px] touch-manipulation"
        >
          <Home className="w-5 h-5" />
          Go to Today
        </button>
      </motion.div>
    </div>
  );
}
