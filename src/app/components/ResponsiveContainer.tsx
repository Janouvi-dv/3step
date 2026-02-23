import { ReactNode } from "react";
import { cn } from "./ui/utils";

interface ResponsiveContainerProps {
  children: ReactNode;
  className?: string;
}

export function ResponsiveContainer({ children, className }: ResponsiveContainerProps) {
  return (
    <div className={cn("w-full max-w-md mx-auto lg:max-w-4xl", className)}>
      {children}
    </div>
  );
}
