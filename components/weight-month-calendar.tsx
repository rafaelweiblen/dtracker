"use client";

import { useRef, useState } from "react";
import { CaretLeft, CaretRight } from "@phosphor-icons/react/ssr";
import { iconSize } from "@/components/ui/icon";
import { cn } from "@/lib/utils";
import {
  WEEKDAYS,
  type ByMonth,
  prevMonth,
  nextMonth,
  formatMonthTitle,
  monthCells,
  isNextMonthDisabled,
  shouldFetchMonth,
  visibleWeights,
  cellPresentation,
} from "@/lib/weight-month-calendar";

interface WeightMonthCalendarProps {
  month: string;
  today: string;
  weights: Record<string, number>;
}

export function WeightMonthCalendar({
  month: initialMonth,
  today,
  weights: initialWeights,
}: WeightMonthCalendarProps) {
  const currentMonth = today.slice(0, 7);
  const [month, setMonth] = useState(initialMonth);
  const [byMonth, setByMonth] = useState<ByMonth>({
    [initialMonth]: initialWeights,
  });
  const monthRef = useRef(month);
  const byMonthRef = useRef(byMonth);
  monthRef.current = month;
  byMonthRef.current = byMonth;

  async function navigate(target: string) {
    if (target > currentMonth) return;
    monthRef.current = target;
    setMonth(target);
    if (!shouldFetchMonth(byMonthRef.current, target, currentMonth)) return;
    const res = await fetch(`/api/weight/${target}`);
    if (!res.ok) return;
    const data = (await res.json()) as Record<string, number>;
    setByMonth((prev) => {
      const next = { ...prev, [target]: data };
      byMonthRef.current = next;
      return next;
    });
  }

  const weights = visibleWeights(byMonth, month);
  const cells = monthCells(month);
  const nextDisabled = isNextMonthDisabled(month, today);
  const monthTitle = formatMonthTitle(month);
  const monthHeading = monthTitle.charAt(0).toUpperCase() + monthTitle.slice(1);

  return (
    <div className="mt-2 flex flex-col gap-3 border-t border-border/70 pt-4">
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={() => void navigate(prevMonth(monthRef.current))}
          aria-label="Mês anterior"
          className="rounded-lg p-2 outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring/40"
        >
          <CaretLeft size={iconSize.md} weight="bold" aria-hidden />
        </button>
        <h2 className="text-base font-semibold">{monthHeading}</h2>
        <button
          type="button"
          onClick={() => void navigate(nextMonth(monthRef.current))}
          disabled={nextDisabled}
          aria-label="Próximo mês"
          className="rounded-lg p-2 outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring/40 disabled:pointer-events-none disabled:opacity-30"
        >
          <CaretRight size={iconSize.md} weight="bold" aria-hidden />
        </button>
      </div>

      <section className="flex flex-col gap-2">
        <p className="text-xs text-muted-foreground">Peso de cada dia, em kg</p>
        <div className="mb-1 grid grid-cols-7 text-center">
          {WEEKDAYS.map((w) => (
            <span
              key={w}
              className="py-1 text-xs font-medium text-muted-foreground"
            >
              {w}
            </span>
          ))}
        </div>
        <div className="grid grid-cols-7 gap-y-1">
          {cells.map((cell) => {
            if (!cell.date) return <div key={cell.key} />;
            const { day, isToday, isFuture, weightLabel } = cellPresentation(
              cell.date,
              today,
              weights[cell.date]
            );
            return (
              <div
                key={cell.key}
                className={cn(
                  "flex min-h-12 flex-col items-center justify-center rounded-xl px-0.5 py-1",
                  isToday && "bg-primary text-primary-foreground glow-crimson",
                  isFuture && "opacity-30"
                )}
              >
                <span
                  className={`text-[11px] ${isToday ? "text-primary-foreground/80" : "text-muted-foreground"}`}
                >
                  {day}
                </span>
                <span className="text-[11px] font-semibold tabular-nums leading-none">
                  {weightLabel}
                </span>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
