import { memo } from "react";
import { Check, Clock, Zap, Pencil, Trash2 } from "lucide-react";
import { cn } from "./ui/utils";
import { motion } from "motion/react";

interface TaskCardProps {
  title: string;
  subtitle?: string;
  time?: string;
  duration?: string;
  color?: string;
  isPersonal?: boolean;
  onComplete?: () => void;
  onReschedule?: () => void;
  onSimplify?: () => void;
  onEdit?: () => void;
  onDelete?: () => void;
  onClick?: () => void;
}

export const TaskCard = memo(function TaskCard({
  title,
  subtitle,
  time,
  duration,
  color = "rgb(229, 204, 184)",
  isPersonal = false,
  onComplete,
  onReschedule,
  onSimplify,
  onEdit,
  onDelete,
  onClick,
}: TaskCardProps) {
  const hasActions = onComplete || onReschedule || onSimplify || onEdit || onDelete;

  return (
    <motion.div
      whileTap={{ scale: 0.98 }}
      className={cn(
        "rounded-[20px] p-5 shadow-sm cursor-pointer relative overflow-hidden",
        isPersonal ? "bg-white border-2 border-gray-200" : "text-white"
      )}
      style={!isPersonal ? { backgroundColor: color } : undefined}
      onClick={onClick}
      role="article"
      aria-label={`Task: ${title}`}
    >
      <div className="flex justify-between items-start mb-3">
        <div className="flex-1 min-w-0">
          <h3 className={cn(
            "font-semibold text-base mb-1 truncate",
            isPersonal ? "text-foreground" : "text-white"
          )}>
            {title}
          </h3>
          {subtitle && (
            <p className={cn(
              "text-sm",
              isPersonal ? "text-muted-foreground" : "text-white/80"
            )}>
              {subtitle}
            </p>
          )}
          {duration && (
            <p className={cn(
              "text-xs mt-1",
              isPersonal ? "text-muted-foreground" : "text-white/70"
            )}>
              {duration}
            </p>
          )}
        </div>
        {time && (
          <div className={cn(
            "text-sm font-medium flex-shrink-0 ml-3",
            isPersonal ? "text-foreground" : "text-white"
          )}>
            {time}
          </div>
        )}
      </div>

      {hasActions && (
        <div className="flex gap-2 mt-3 flex-wrap">
          {onComplete && (
            <motion.button
              whileTap={{ scale: 0.95 }}
              onClick={(e) => { e.stopPropagation(); onComplete(); }}
              aria-label={`Mark "${title}" as done`}
              className={cn(
                "flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-medium min-h-[32px] touch-manipulation",
                isPersonal
                  ? "bg-green-100 text-green-700"
                  : "bg-white/20 text-white backdrop-blur-sm"
              )}
            >
              <Check className="w-3 h-3" />
              Done
            </motion.button>
          )}
          {onReschedule && (
            <motion.button
              whileTap={{ scale: 0.95 }}
              onClick={(e) => { e.stopPropagation(); onReschedule(); }}
              aria-label={`Reschedule "${title}"`}
              className={cn(
                "flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-medium min-h-[32px] touch-manipulation",
                isPersonal
                  ? "bg-orange-100 text-orange-700"
                  : "bg-white/20 text-white backdrop-blur-sm"
              )}
            >
              <Clock className="w-3 h-3" />
              Later
            </motion.button>
          )}
          {onSimplify && (
            <motion.button
              whileTap={{ scale: 0.95 }}
              onClick={(e) => { e.stopPropagation(); onSimplify(); }}
              aria-label={`Simplify "${title}"`}
              className={cn(
                "flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-medium min-h-[32px] touch-manipulation",
                isPersonal
                  ? "bg-purple-100 text-purple-700"
                  : "bg-white/20 text-white backdrop-blur-sm"
              )}
            >
              <Zap className="w-3 h-3" />
              Simplify
            </motion.button>
          )}
          {onEdit && (
            <motion.button
              whileTap={{ scale: 0.95 }}
              onClick={(e) => { e.stopPropagation(); onEdit(); }}
              aria-label={`Edit "${title}"`}
              className={cn(
                "flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-medium min-h-[32px] touch-manipulation",
                isPersonal
                  ? "bg-blue-100 text-blue-700"
                  : "bg-white/20 text-white backdrop-blur-sm"
              )}
            >
              <Pencil className="w-3 h-3" />
              Edit
            </motion.button>
          )}
          {onDelete && (
            <motion.button
              whileTap={{ scale: 0.95 }}
              onClick={(e) => { e.stopPropagation(); onDelete(); }}
              aria-label={`Delete "${title}"`}
              className={cn(
                "flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-medium min-h-[32px] touch-manipulation",
                isPersonal
                  ? "bg-red-100 text-red-700"
                  : "bg-red-500/30 text-white backdrop-blur-sm"
              )}
            >
              <Trash2 className="w-3 h-3" />
              Delete
            </motion.button>
          )}
        </div>
      )}
    </motion.div>
  );
});
