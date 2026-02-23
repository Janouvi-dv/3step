import { cn } from "./ui/utils";
import { Check, RotateCcw } from "lucide-react";

interface CalendarCardProps {
  month: string;
  year: number;
  color: string;
  days: Array<{
    date: number;
    isToday?: boolean;
    businessTasks?: number;
    personalTasks?: number;
    completed?: number;
    rescheduled?: boolean;
  }>;
  onDayClick?: (day: number) => void;
}

export function CalendarCard({ month, year, color, days, onDayClick }: CalendarCardProps) {
  const firstDay = new Date(year, getMonthIndex(month), 1).getDay();
  const daysInMonth = new Date(year, getMonthIndex(month) + 1, 0).getDate();

  return (
    <div
      className="rounded-[24px] p-6 shadow-lg text-white"
      style={{ backgroundColor: color }}
    >
      <h3 className="text-2xl font-bold mb-4">{month}</h3>
      
      {/* Weekday headers */}
      <div className="grid grid-cols-7 gap-2 mb-3">
        {["S", "M", "T", "W", "T", "F", "S"].map((day, idx) => (
          <div key={idx} className="text-center text-xs font-semibold opacity-70">
            {day}
          </div>
        ))}
      </div>

      {/* Calendar grid */}
      <div className="grid grid-cols-7 gap-2">
        {/* Empty cells for days before month starts */}
        {Array.from({ length: firstDay === 0 ? 6 : firstDay - 1 }).map((_, idx) => (
          <div key={`empty-${idx}`} />
        ))}

        {/* Days of the month */}
        {Array.from({ length: daysInMonth }, (_, i) => i + 1).map((day) => {
          const dayData = days.find((d) => d.date === day);

          return (
            <div
              key={day}
              onClick={() => onDayClick?.(day)}
              className={cn(
                "aspect-square rounded-xl p-1 flex flex-col items-center justify-center relative transition-all cursor-pointer",
                dayData?.isToday ? "bg-white/30 ring-2 ring-white" : "hover:bg-white/10"
              )}
            >
              <span className="text-sm font-bold mb-0.5">{day}</span>
              
              {dayData && (
                <div className="flex gap-0.5 mt-1">
                  {/* Business tasks indicators */}
                  {Array.from({ length: Math.min(dayData.businessTasks || 0, 3) }).map((_, idx) => (
                    <div
                      key={`b-${idx}`}
                      className={cn(
                        "w-1 h-1 rounded-full",
                        (dayData.completed || 0) > idx ? "bg-white" : "bg-white/40"
                      )}
                    />
                  ))}
                </div>
              )}

              {/* Status icons */}
              {dayData && dayData.completed === (dayData.businessTasks || 0) + (dayData.personalTasks || 0) && (
                <Check className="w-3 h-3 absolute -top-1 -right-1 text-white" />
              )}
              {dayData && dayData.rescheduled && (
                <RotateCcw className="w-2.5 h-2.5 absolute -bottom-0.5 -right-0.5 text-white/70" />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function getMonthIndex(monthName: string): number {
  const months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  return months.findIndex((m) => m === monthName);
}
