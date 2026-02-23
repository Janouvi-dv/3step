import { useState } from "react";
import { useNavigate } from "react-router";
import { Zap, Calendar, Clock, Target } from "lucide-react";
import { TopBar } from "../components/TopBar";
import { generateTasks, saveProject } from "../utils/api";
import { toast } from "sonner";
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

export function ProjectInput() {
  const navigate = useNavigate();
  const [project, setProject] = useState("");
  const [deadline, setDeadline] = useState("");
  const [timeAvailable, setTimeAvailable] = useState("1h");
  const [energy, setEnergy] = useState("Med");
  const [mode, setMode] = useState("Medium");
  const [isGenerating, setIsGenerating] = useState(false);

  const handleGenerate = async () => {
    if (!project.trim()) {
      toast.error("Please describe your project");
      return;
    }

    setIsGenerating(true);
    
    try {
      await saveProject({
        description: project,
        deadline,
        timeAvailable,
        energy,
        mode,
      });

      const response = await generateTasks({
        projectDescription: project,
        deadline,
        timeAvailable,
        energy,
        mode,
      });

      const usedProvider = response.tasks[0]?.provider;
      const isDemoMode = !usedProvider || usedProvider === "none";

      if (isDemoMode) {
        toast.success("Demo tasks generated!", {
          description: "AI generation unavailable. Using sample tasks.",
          duration: 6000,
        });
      } else {
        toast.success(`${usedProvider === 'gemini' ? 'Gemini' : 'AI'} generated your daily plan!`, {
          description: `${response.tasks.length} personalized tasks created`,
        });
      }

      navigate("/today");
    } catch (error) {
      console.error("Failed to generate tasks:", error);
      const errorMessage = error instanceof Error ? error.message : String(error);
      
      if (errorMessage.includes("quota") || errorMessage.includes("rate limit")) {
        toast.error("AI Quota Exceeded", {
          description: "Your AI account has exceeded its quota. Please try again later.",
          duration: 7000,
        });
      } else if (errorMessage.includes("API key") || errorMessage.includes("api_key")) {
        toast.error("API Key Required", {
          description: "Please configure your API key to use AI features.",
          duration: 5000,
        });
      } else {
        toast.error("Failed to generate tasks", {
          description: errorMessage.length > 100 
            ? "An error occurred. Check console for details." 
            : errorMessage,
          duration: 5000,
        });
      }
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <TopBar showBack title="New Project" />

      <motion.div
        variants={container}
        initial="hidden"
        animate="show"
        className="flex-1 px-4 sm:px-6 py-4 sm:py-8 max-w-2xl mx-auto w-full overflow-y-auto"
      >
        <motion.div variants={item} className="mb-6 sm:mb-8">
          <label htmlFor="project-desc" className="block font-bold text-foreground mb-3 text-center text-lg sm:text-[20px]">
            Describe your project
          </label>
          <textarea
            id="project-desc"
            value={project}
            onChange={(e) => setProject(e.target.value)}
            placeholder="I want to launch my agency and get my first 3 clients..."
            className="w-full h-36 sm:h-40 p-4 rounded-[20px] bg-white border-2 border-gray-200 focus:border-[#D5583C] outline-none resize-none text-base transition-colors"
          />
        </motion.div>

        <motion.div variants={item} className="space-y-5 sm:space-y-6 mb-6 sm:mb-8">
          <div>
            <label htmlFor="deadline" className="flex items-center gap-2 font-bold text-foreground mb-3 text-base sm:text-[17px]">
              <Calendar className="w-4 h-4 sm:w-5 sm:h-5 text-[#D5583C]" />
              Deadline (optional)
            </label>
            <input
              id="deadline"
              type="date"
              value={deadline}
              onChange={(e) => setDeadline(e.target.value)}
              className="px-4 py-3 rounded-full bg-white border-2 border-gray-200 focus:border-[#D5583C] outline-none text-sm w-full sm:w-auto min-h-[44px]"
            />
          </div>

          <motion.div variants={item}>
            <label className="flex items-center gap-2 font-bold text-foreground mb-3 text-base sm:text-[17px]">
              <Clock className="w-4 h-4 sm:w-5 sm:h-5 text-[#D5583C]" />
              Time available today
            </label>
            <div className="flex gap-2 flex-wrap" role="radiogroup" aria-label="Time available">
              {["30m", "1h", "2h", "3h+"].map((time) => (
                <motion.button
                  key={time}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setTimeAvailable(time)}
                  role="radio"
                  aria-checked={timeAvailable === time}
                  className={`px-4 sm:px-5 py-2.5 sm:py-3 rounded-full text-sm font-semibold transition-all min-h-[44px] touch-manipulation ${
                    timeAvailable === time
                      ? "bg-[#D5583C] text-white"
                      : "bg-white text-foreground hover:bg-gray-100"
                  }`}
                >
                  {time}
                </motion.button>
              ))}
            </div>
          </motion.div>

          <motion.div variants={item}>
            <label className="flex items-center gap-2 font-bold text-foreground mb-3 text-base sm:text-[17px]">
              <Zap className="w-4 h-4 sm:w-5 sm:h-5 text-[#D5583C]" />
              Energy level
            </label>
            <div className="flex gap-2 flex-wrap" role="radiogroup" aria-label="Energy level">
              {["Low", "Med", "High"].map((level) => (
                <motion.button
                  key={level}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setEnergy(level)}
                  role="radio"
                  aria-checked={energy === level}
                  className={`px-4 sm:px-5 py-2.5 sm:py-3 rounded-full text-sm font-semibold transition-all min-h-[44px] touch-manipulation ${
                    energy === level
                      ? "bg-[#D5583C] text-white"
                      : "bg-white text-foreground hover:bg-gray-100"
                  }`}
                >
                  {level}
                </motion.button>
              ))}
            </div>
          </motion.div>

          <motion.div variants={item}>
            <label className="flex items-center gap-2 font-bold text-foreground mb-3 text-base sm:text-[17px]">
              <Target className="w-4 h-4 sm:w-5 sm:h-5 text-[#D5583C]" />
              Planning mode
            </label>
            <div className="flex gap-2 flex-wrap" role="radiogroup" aria-label="Planning mode">
              {["Strict", "Medium", "Flexible"].map((m) => (
                <motion.button
                  key={m}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setMode(m)}
                  role="radio"
                  aria-checked={mode === m}
                  className={`px-4 sm:px-5 py-2.5 sm:py-3 rounded-full text-sm font-semibold transition-all min-h-[44px] touch-manipulation ${
                    mode === m
                      ? "bg-[#D5583C] text-white"
                      : "bg-white text-foreground hover:bg-gray-100"
                  }`}
                >
                  {m}
                </motion.button>
              ))}
            </div>
          </motion.div>
        </motion.div>

        <motion.button
          variants={item}
          whileTap={{ scale: 0.98 }}
          onClick={handleGenerate}
          disabled={!project.trim() || isGenerating}
          className="w-full px-8 py-4 rounded-full bg-gradient-to-r from-[#D5583C] to-[#D5583C]/80 text-white font-semibold shadow-lg hover:shadow-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 text-lg sm:text-[20px] min-h-[56px] touch-manipulation"
        >
          {isGenerating ? (
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
            >
              <Zap className="w-5 h-5" />
            </motion.div>
          ) : (
            <Zap className="w-5 h-5" />
          )}
          {isGenerating ? "Generating..." : "Generate Today's 3 Steps"}
        </motion.button>
      </motion.div>
    </div>
  );
}
