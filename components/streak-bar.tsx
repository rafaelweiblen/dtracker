import { Barbell } from "@phosphor-icons/react/ssr";
import { iconSize } from "@/components/ui/icon";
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
        "flex min-h-[5.5rem] w-full flex-col justify-between rounded-2xl border border-border bg-card p-3.5",
        "transition-opacity active:opacity-85",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
          Sequência
        </span>
        <Barbell
          size={iconSize.md}
          weight="fill"
          className="shrink-0 text-success"
          aria-hidden
        />
      </div>
      <div className="flex items-baseline gap-1">
        <span
          className={
            exerciseStreak > 0
              ? "text-metric text-success tabular-nums"
              : "text-metric text-muted-foreground tabular-nums"
          }
        >
          {exerciseStreak}
        </span>
        <span className="text-xs text-muted-foreground">
          {exerciseStreak === 1 ? "dia" : "dias"}
        </span>
      </div>
    </Link>
  );
}
