import { useState, useRef, useEffect, useCallback } from "react";
import { Loader2, ArrowUp, Search, Sparkles, Mic, Zap, ArrowLeft } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { useNavigate } from "react-router";
import {
  onboardingChat, acceptPlan, sendChatMessage,
  type ProjectSchema, type ExecutionPlan, type OnboardingResponse,
} from "../utils/api";
import { ProjectSchemaView } from "../components/ProjectSchemaView";
import { ExecutionPlanView } from "../components/ExecutionPlanView";
import { useAuth } from "../components/AuthGuard";
import { toast } from "sonner";

type Step = "welcome" | "describe" | "summarize" | "confirm" | "schema" | "plan" | "done" | "chat";

interface Message {
  id: string;
  content: string;
  isUser: boolean;
  timestamp: Date;
  schema?: ProjectSchema;
  plan?: ExecutionPlan;
}

function Logo3Step({ size = 80 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg" className="text-white drop-shadow-md relative z-10" aria-hidden="true">
      <rect x="4" y="8" width="8" height="16" rx="2" fill="currentColor" />
      <rect x="14" y="4" width="8" height="24" rx="2" fill="currentColor" fillOpacity="0.9" />
      <rect x="24" y="10" width="4" height="12" rx="2" fill="currentColor" fillOpacity="0.7" />
    </svg>
  );
}

export function AIChat() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const userName = user?.user_metadata?.full_name?.split(" ")[0] || "";

  const [step, setStep] = useState<Step>("welcome");
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [accepting, setAccepting] = useState(false);
  const [hasStarted, setHasStarted] = useState(false);
  const [currentSchema, setCurrentSchema] = useState<ProjectSchema | null>(null);
  const [currentPlan, setCurrentPlan] = useState<ExecutionPlan | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const historyRef = useRef<{ role: string; content: string }[]>([]);

  const scrollToBottom = useCallback(() => {
    setTimeout(() => messagesEndRef.current?.scrollIntoView({ behavior: "smooth" }), 100);
  }, []);

  useEffect(() => { scrollToBottom(); }, [messages, scrollToBottom]);

  const addMessage = useCallback((content: string, isUser: boolean, extra?: Partial<Message>) => {
    const msg: Message = {
      id: Date.now().toString() + Math.random(),
      content,
      isUser,
      timestamp: new Date(),
      ...extra,
    };
    setMessages(prev => [...prev, msg]);
    if (isUser) {
      historyRef.current.push({ role: "user", content });
    } else if (content) {
      historyRef.current.push({ role: "assistant", content });
    }
    return msg;
  }, []);

  useEffect(() => {
    let mounted = true;
    async function init() {
      setIsLoading(true);
      try {
        const res = await onboardingChat("welcome", "", [], userName);
        if (!mounted) return;
        if (res.type === "text") addMessage(res.content, false);
        setStep("describe");
        setHasStarted(true);
      } catch {
        if (!mounted) return;
        addMessage(
          `Welcome${userName ? ` ${userName}` : ""}! Tell me about your project — what are you building, who is it for, and what problem does it solve?`,
          false,
        );
        setStep("describe");
        setHasStarted(true);
      } finally {
        if (mounted) setIsLoading(false);
      }
    }
    init();
    return () => { mounted = false; };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const processResponse = useCallback((res: OnboardingResponse) => {
    if (res.type === "text") {
      addMessage(res.content, false);
    } else if (res.type === "schema") {
      setCurrentSchema(res.schema);
      addMessage("", false, { schema: res.schema });
      setStep("schema");
    } else if (res.type === "plan") {
      setCurrentPlan(res.plan);
      addMessage("", false, { plan: res.plan });
      setStep("plan");
    }
  }, [addMessage]);

  const handleSend = useCallback(async (text = input) => {
    if (!text.trim() || isLoading) return;

    addMessage(text, true);
    setInput("");
    setIsLoading(true);

    try {
      if (step === "describe") {
        const res = await onboardingChat("summarize", text, historyRef.current, userName);
        processResponse(res);
        setStep("confirm");
      } else if (step === "confirm") {
        const lower = text.toLowerCase().trim();
        const isYes = ["yes", "oui", "ok", "correct", "c'est bon", "parfait", "exactement", "y", "yep", "yeah"].some(w => lower.includes(w));

        if (isYes) {
          addMessage("Generating your project schema...", false);
          setStep("schema");
          const res = await onboardingChat("schema", "Generate the project schema based on the conversation.", historyRef.current, userName);
          setMessages(prev => prev.filter(m => m.content !== "Generating your project schema..."));
          processResponse(res);
        } else {
          const res = await onboardingChat("summarize", text, historyRef.current, userName);
          processResponse(res);
        }
      } else if (step === "chat" || step === "done") {
        const res = await sendChatMessage(text, historyRef.current.slice(-10));
        addMessage(res.response || "I'm here to help!", false);
      } else {
        const res = await onboardingChat("summarize", text, historyRef.current, userName);
        processResponse(res);
        setStep("confirm");
      }
    } catch (error: any) {
      console.error("Chat error:", error);
      addMessage("Sorry, something went wrong. Please try again.", false);
    } finally {
      setIsLoading(false);
    }
  }, [input, isLoading, step, userName, addMessage, processResponse]);

  const handleGeneratePlan = useCallback(async () => {
    setIsLoading(true);
    addMessage("Generating your 14-day execution plan...", false);

    try {
      const res = await onboardingChat("plan", "Generate the 14-day execution plan.", historyRef.current, userName);
      setMessages(prev => prev.filter(m => m.content !== "Generating your 14-day execution plan..."));
      processResponse(res);
    } catch {
      setMessages(prev => prev.filter(m => m.content !== "Generating your 14-day execution plan..."));
      addMessage("Failed to generate plan. Please try again.", false);
    } finally {
      setIsLoading(false);
    }
  }, [userName, addMessage, processResponse]);

  const handleAcceptPlan = useCallback(async () => {
    if (!currentPlan) return;
    setAccepting(true);
    try {
      const result = await acceptPlan(currentPlan, currentSchema?.projectName);
      if (result.success) {
        toast.success(`${result.totalTasks} tasks scheduled across ${result.totalDays} days!`);
        setStep("done");
        addMessage(
          `Your plan is live! ${result.totalTasks} tasks have been added to your agenda across ${result.totalDays} days. Let's start with today's 3 tasks.`,
          false,
        );
        setTimeout(() => navigate("/today"), 2000);
      }
    } catch (error: any) {
      toast.error(error.message || "Failed to accept plan");
    } finally {
      setAccepting(false);
    }
  }, [currentPlan, currentSchema, navigate, addMessage]);

  const handleVoiceInput = useCallback(() => {
    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SR) {
      const recognition = new SR();
      recognition.lang = "fr-FR";
      recognition.onresult = (event: any) => {
        setInput(event.results[0][0].transcript);
        inputRef.current?.focus();
      };
      recognition.onerror = () => toast.error("Voice input failed.");
      recognition.start();
    } else {
      toast.error("Voice input not supported.");
    }
  }, []);

  const stepProgress = { welcome: 0, describe: 1, summarize: 2, confirm: 2, schema: 3, plan: 4, done: 5, chat: 5 };
  const progressPct = (stepProgress[step] / 5) * 100;

  return (
    <div className="min-h-screen flex flex-col bg-white pb-safe-offset-bottom">
      {/* Header with back button + progress */}
      <header className="px-6 py-6 flex items-center justify-between">
        <button
          onClick={() => navigate("/today")}
          aria-label="Back to home"
          className="p-2 -ml-2 hover:bg-gray-100 rounded-full transition-colors touch-manipulation"
        >
          <ArrowLeft className="w-6 h-6 text-gray-900" />
        </button>
        <span className="text-[10px] font-bold text-[#D5583C] bg-[#FFEAE3] px-3 py-1.5 rounded-full uppercase tracking-wider">
          Step {Math.min(stepProgress[step] + 1, 5)}/5
        </span>
      </header>

      <div className="flex-1 flex flex-col relative overflow-hidden">
        <div className="flex-1 overflow-y-auto px-6 pb-48 scrollbar-hide">
          <AnimatePresence mode="popLayout">
            {!hasStarted ? (
              /* ── Loading state: big centered orb ── */
              <motion.div
                key="loading"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0, y: -30 }}
                transition={{ duration: 0.3 }}
                className="flex flex-col items-center pt-10"
              >
                <motion.div
                  initial={{ scale: 0.9, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ duration: 0.5, type: "spring", stiffness: 200, damping: 20 }}
                  className="w-48 h-48 rounded-full bg-gradient-to-br from-[#FFDCA8] via-[#D5583C] to-[#C14A33] shadow-[0_20px_60px_-10px_rgba(213,88,60,0.4)] mb-8 relative flex items-center justify-center overflow-hidden"
                >
                  <div className="absolute inset-0 bg-gradient-to-t from-black/10 to-transparent pointer-events-none" />
                  <div className="absolute top-8 left-10 w-20 h-20 bg-white/20 blur-2xl rounded-full pointer-events-none" />
                  <Loader2 className="w-16 h-16 text-white animate-spin relative z-10 drop-shadow-md" />
                </motion.div>

                <h1 className="text-2xl font-bold text-center text-gray-900 mb-2 max-w-xs leading-tight">
                  Setting up your AI assistant...
                </h1>
                <p className="text-gray-400 text-center text-sm">This only takes a moment</p>
              </motion.div>
            ) : (
              /* ── Chat started ── */
              <motion.div
                key="chat"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="space-y-6 pt-2"
              >
                {/* Centered 3Step logo orb (smaller, stays at top) */}
                <div className="flex flex-col items-center mb-4">
                  <motion.div
                    layoutId="orb"
                    className="w-20 h-20 rounded-full bg-gradient-to-br from-[#FFDCA8] via-[#D5583C] to-[#C14A33] shadow-[0_12px_40px_-8px_rgba(213,88,60,0.35)] flex items-center justify-center relative overflow-hidden"
                  >
                    <div className="absolute inset-0 bg-gradient-to-t from-black/10 to-transparent pointer-events-none" />
                    <div className="absolute top-3 left-4 w-8 h-8 bg-white/20 blur-xl rounded-full pointer-events-none" />
                    <Logo3Step size={40} />
                  </motion.div>
                  <h2 className="text-lg font-bold text-gray-900 mt-3">3Step AI</h2>
                  <p className="text-xs text-gray-400 mt-0.5">Your project planning assistant</p>

                  {/* Progress bar under logo */}
                  <div className="w-32 h-1 bg-gray-100 rounded-full overflow-hidden mt-3">
                    <motion.div
                      className="h-full bg-gradient-to-r from-[#D5583C] to-[#E8A838] rounded-full"
                      initial={{ width: 0 }}
                      animate={{ width: `${progressPct}%` }}
                      transition={{ duration: 0.5, ease: "easeOut" }}
                    />
                  </div>
                </div>

                {/* Messages */}
                {messages.map((message) => (
                  <motion.div
                    key={message.id}
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3, ease: [0.25, 0.1, 0.25, 1] }}
                    className={`flex flex-col ${message.isUser ? "items-end" : "items-start"}`}
                  >
                    {message.isUser ? (
                      <div className="bg-gray-100 px-5 py-3 rounded-[24px] rounded-tr-sm text-gray-900 max-w-[85%] text-sm">
                        {message.content}
                      </div>
                    ) : message.schema ? (
                      <div className="w-full">
                        <ProjectSchemaView
                          schema={message.schema}
                          onContinue={handleGeneratePlan}
                        />
                      </div>
                    ) : message.plan ? (
                      <div className="w-full">
                        <ExecutionPlanView
                          plan={message.plan}
                          onAccept={handleAcceptPlan}
                          accepting={accepting}
                        />
                      </div>
                    ) : (
                      <div className="w-full">
                        <div className="flex items-center gap-2 mb-2">
                          <div className="w-7 h-7 rounded-full bg-gradient-to-br from-[#FFDCA8] via-[#D5583C] to-[#C14A33] flex items-center justify-center flex-shrink-0 shadow-sm">
                            <Logo3Step size={14} />
                          </div>
                          <span className="text-xs font-semibold text-gray-500">3Step AI</span>
                        </div>
                        <div className="bg-gray-50 px-5 py-4 rounded-2xl border border-gray-100 text-gray-800 text-sm leading-relaxed whitespace-pre-wrap">
                          {message.content}
                        </div>
                      </div>
                    )}
                  </motion.div>
                ))}

                {isLoading && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="flex items-center gap-3 py-4"
                    role="status"
                  >
                    <div className="w-7 h-7 rounded-full bg-gradient-to-br from-[#FFDCA8] via-[#D5583C] to-[#C14A33] flex items-center justify-center shadow-sm">
                      <Loader2 className="w-3.5 h-3.5 text-white animate-spin" />
                    </div>
                    <div className="flex gap-1">
                      {[0, 1, 2].map(i => (
                        <motion.div
                          key={i}
                          className="w-2 h-2 rounded-full bg-gray-300"
                          animate={{ scale: [1, 1.3, 1], opacity: [0.4, 1, 0.4] }}
                          transition={{ repeat: Infinity, duration: 1.2, delay: i * 0.2 }}
                        />
                      ))}
                    </div>
                  </motion.div>
                )}
                <div ref={messagesEndRef} className="h-4" />
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Input bar */}
        {step !== "schema" && step !== "plan" && (
          <div className="absolute bottom-6 left-0 right-0 px-6">
            <motion.div
              initial={{ y: 30, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.2, duration: 0.4, ease: [0.25, 0.1, 0.25, 1] }}
              className="bg-white rounded-[32px] p-2 pl-5 pr-2 shadow-[0_8px_30px_rgba(0,0,0,0.12)] border border-gray-100 flex items-center gap-2"
            >
              <div className="flex-1 flex flex-col gap-1 py-1">
                <input
                  ref={inputRef}
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleSend()}
                  placeholder={
                    step === "describe"
                      ? "Describe your project in detail..."
                      : step === "confirm"
                      ? "Yes to continue or type corrections..."
                      : "Ask me anything..."
                  }
                  aria-label="Type your message"
                  className="w-full outline-none text-gray-900 placeholder:text-gray-400 text-sm bg-transparent"
                />
                <div className="flex items-center gap-3 mt-1">
                  <span className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FFEAE3] text-[#D5583C] text-[10px] font-bold tracking-wide uppercase">
                    <Sparkles className="w-3 h-3 fill-[#D5583C]" />
                    AI Mode
                  </span>
                  <span className="flex items-center gap-1.5 px-2 py-1 rounded-full text-gray-400 text-[10px] font-bold tracking-wide uppercase">
                    <Search className="w-3 h-3" />
                    Standard
                  </span>
                </div>
              </div>

              <button
                onClick={handleVoiceInput}
                aria-label="Voice input"
                className="w-12 h-12 rounded-full bg-gray-100 text-gray-900 flex items-center justify-center hover:bg-gray-200 transition-colors flex-shrink-0 touch-manipulation"
              >
                <Mic className="w-5 h-5" />
              </button>

              <button
                onClick={() => handleSend()}
                disabled={!input.trim() || isLoading}
                aria-label="Send message"
                className="w-12 h-12 rounded-full bg-black text-white flex items-center justify-center hover:bg-gray-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex-shrink-0 touch-manipulation"
              >
                {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <ArrowUp className="w-6 h-6" />}
              </button>
            </motion.div>
          </div>
        )}
      </div>
    </div>
  );
}
