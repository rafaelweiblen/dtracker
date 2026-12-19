import { Dumbbell } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";

interface StreakBarProps {
  exerciseStreak: number;
}

export function StreakBar({ exerciseStreak }: StreakBarProps) {
  return (
    <Link
      href="/streaks"
      className={cn(
        "flex min-h-[5.5rem] w-full flex-col justify-between rounded-2xl border border-primary/25 bg-primary/[0.07] p-3.5",
        "transition-opacity active:opacity-85",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <span className="text-[10px] font-semibold uppercase tracking-wider text-primary/90">
          Exercício
        </span>
        <Dumbbell size={17} className="shrink-0 text-primary" aria-hidden />
      </div>
      <div className="flex items-baseline gap-1">
        <span className="text-metric text-primary tabular-nums">
          {exerciseStreak}
        </span>
        <span className="text-xs text-muted-foreground">dias seguidos</span>
      </div>
    </Link>
  );
}
