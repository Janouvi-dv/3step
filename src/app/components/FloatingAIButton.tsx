import { Zap } from "lucide-react";
import { useNavigate } from "react-router";
import { motion } from "motion/react";

export function FloatingAIButton() {
  const navigate = useNavigate();

  return (
    <motion.button
      onClick={() => navigate("/ai-chat")}
      className="fixed bottom-24 right-6 w-14 h-14 rounded-full bg-gradient-to-br from-[#D5583C] to-[#99A0CB] text-white shadow-xl flex items-center justify-center z-40"
      whileHover={{ scale: 1.1 }}
      whileTap={{ scale: 0.95 }}
      initial={{ scale: 0, opacity: 0 }}
      animate={{ 
        scale: 1, 
        opacity: 1,
        boxShadow: [
          "0 10px 25px rgba(213, 88, 60, 0.2)",
          "0 10px 35px rgba(213, 88, 60, 0.4)",
          "0 10px 25px rgba(213, 88, 60, 0.2)",
        ]
      }}
      transition={{ 
        scale: { delay: 0.5, type: "spring", stiffness: 200 },
        opacity: { delay: 0.5 },
        boxShadow: { duration: 2, repeat: Infinity, ease: "easeInOut" }
      }}
    >
      <Zap className="w-6 h-6" />
    </motion.button>
  );
}