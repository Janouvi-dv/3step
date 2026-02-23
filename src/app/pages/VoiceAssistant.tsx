import { useState, useCallback } from "react";
import { Mic, MicOff } from "lucide-react";
import { TopBar } from "../components/TopBar";
import { motion, AnimatePresence } from "motion/react";
import { toast } from "sonner";

const VOICE_COMMANDS = [
  "Plan my day",
  "What's next?",
  "Complete this task",
  "Reschedule to tomorrow",
  "Show my progress",
] as const;

export function VoiceAssistant() {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [response, setResponse] = useState("");

  const handleToggleListening = useCallback(() => {
    if (!isListening) {
      setIsListening(true);
      setTranscript("");
      setResponse("");

      const SpeechRecognition = (window as unknown as { SpeechRecognition?: typeof window.SpeechRecognition; webkitSpeechRecognition?: typeof window.SpeechRecognition }).SpeechRecognition
        || (window as unknown as { webkitSpeechRecognition?: typeof window.SpeechRecognition }).webkitSpeechRecognition;

      if (SpeechRecognition) {
        const recognition = new SpeechRecognition();
        recognition.onresult = (event: SpeechRecognitionEvent) => {
          const text = event.results[0][0].transcript;
          setTranscript(text);
          setIsListening(false);
          setResponse(`I've processed your request: "${text}". Check your Today view for updates!`);
        };
        recognition.onerror = () => {
          setIsListening(false);
          toast.error("Voice recognition failed. Please try again.");
        };
        recognition.onend = () => {
          setIsListening(false);
        };
        recognition.start();
      } else {
        setTimeout(() => {
          setTranscript("Plan my day");
          setTimeout(() => {
            setIsListening(false);
            setResponse("I've created 3 focused tasks for today based on your project. Check your Today view to see them!");
          }, 1500);
        }, 2000);
      }
    } else {
      setIsListening(false);
    }
  }, [isListening]);

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <TopBar showBack title="Voice Assistant" />

      <div className="flex-1 flex flex-col items-center justify-center px-8">
        <motion.button
          onClick={handleToggleListening}
          aria-label={isListening ? "Stop listening" : "Start listening"}
          className={`w-32 h-32 rounded-full flex items-center justify-center shadow-2xl transition-all relative ${
            isListening
              ? "bg-gradient-to-br from-[#D5583C] to-[#99A0CB]"
              : "bg-white hover:shadow-xl"
          }`}
          whileTap={{ scale: 0.95 }}
        >
          {isListening ? (
            <MicOff className="w-16 h-16 text-white relative z-10" />
          ) : (
            <Mic className="w-16 h-16 text-foreground" />
          )}

          {isListening && (
            <>
              <motion.div
                className="absolute inset-0 rounded-full bg-gradient-to-br from-[#D5583C] to-[#99A0CB]"
                animate={{
                  scale: [1, 1.2, 1],
                  opacity: [0.5, 0, 0.5],
                }}
                transition={{ duration: 2, repeat: Infinity }}
              />
              <motion.div
                className="absolute inset-0 rounded-full bg-gradient-to-br from-[#D5583C] to-[#99A0CB]"
                animate={{
                  scale: [1, 1.4, 1],
                  opacity: [0.3, 0, 0.3],
                }}
                transition={{ duration: 2, repeat: Infinity, delay: 0.5 }}
              />
            </>
          )}
        </motion.button>

        <p className="mt-8 text-lg font-semibold text-center" role="status">
          {isListening ? "Listening..." : "Tap to speak"}
        </p>

        <AnimatePresence>
          {transcript && (
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -16 }}
              transition={{ duration: 0.3, ease: [0.25, 0.1, 0.25, 1] }}
              className="mt-8 bg-white rounded-[20px] p-6 shadow-lg max-w-md"
            >
              <p className="text-sm text-muted-foreground mb-2">You said:</p>
              <p className="text-base font-semibold">{transcript}</p>
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {response && (
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -16 }}
              transition={{ duration: 0.3, ease: [0.25, 0.1, 0.25, 1] }}
              className="mt-4 bg-gradient-to-r from-[#D5583C] to-[#99A0CB] rounded-[20px] p-6 shadow-lg max-w-md text-white"
            >
              <p className="text-sm opacity-80 mb-2">AI Assistant:</p>
              <p className="text-base">{response}</p>
            </motion.div>
          )}
        </AnimatePresence>

        {!isListening && !transcript && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.4 }}
            className="mt-12 max-w-md"
          >
            <p className="text-sm text-muted-foreground text-center mb-4">
              Try these commands:
            </p>
            <div className="flex flex-wrap gap-2 justify-center">
              {VOICE_COMMANDS.map((cmd) => (
                <span
                  key={cmd}
                  className="px-4 py-2 rounded-full bg-white text-sm font-medium text-foreground shadow-sm"
                >
                  &ldquo;{cmd}&rdquo;
                </span>
              ))}
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}
