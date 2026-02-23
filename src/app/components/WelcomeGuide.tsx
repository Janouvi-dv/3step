import { Info, CheckCircle, Sparkles, Calendar } from "lucide-react";

export function WelcomeGuide() {
  return (
    <div className="bg-white rounded-[24px] p-6 shadow-lg max-w-2xl mx-auto">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[#D5583C] to-[#99A0CB] flex items-center justify-center">
          <Info className="w-6 h-6 text-white" />
        </div>
        <div>
          <h2 className="text-2xl font-bold">Welcome to 3Step</h2>
          <p className="text-sm text-muted-foreground">Your ADHD-friendly planning assistant</p>
        </div>
      </div>

      <div className="space-y-6">
        <div className="flex gap-4">
          <div className="flex-shrink-0 w-8 h-8 rounded-full bg-[#D5583C]/10 flex items-center justify-center">
            <Sparkles className="w-4 h-4 text-[#D5583C]" />
          </div>
          <div>
            <h3 className="font-semibold mb-1">AI-Powered Planning</h3>
            <p className="text-sm text-muted-foreground">
              Describe your project and get 3 focused daily tasks. No overwhelm, just execution.
            </p>
          </div>
        </div>

        <div className="flex gap-4">
          <div className="flex-shrink-0 w-8 h-8 rounded-full bg-[#99A0CB]/10 flex items-center justify-center">
            <CheckCircle className="w-4 h-4 text-[#99A0CB]" />
          </div>
          <div>
            <h3 className="font-semibold mb-1">Stay Consistent</h3>
            <p className="text-sm text-muted-foreground">
              Track your progress, build streaks, and never lose momentum with smart reminders.
            </p>
          </div>
        </div>

        <div className="flex gap-4">
          <div className="flex-shrink-0 w-8 h-8 rounded-full bg-[#9BC184]/10 flex items-center justify-center">
            <Calendar className="w-4 h-4 text-[#9BC184]" />
          </div>
          <div>
            <h3 className="font-semibold mb-1">Visual Planning</h3>
            <p className="text-sm text-muted-foreground">
              Beautiful calendar views with color-coded tasks. See your day, week, and month at a glance.
            </p>
          </div>
        </div>
      </div>

      <div className="mt-6 pt-6 border-t border-gray-200">
        <p className="text-xs text-muted-foreground">
          <strong>Pro Tip:</strong> Add your OpenAI API key in Supabase settings to unlock AI-powered task generation.
        </p>
      </div>
    </div>
  );
}
