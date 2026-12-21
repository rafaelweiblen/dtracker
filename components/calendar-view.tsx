"use client";

import { useState, useEffect } from "react";
import { CaretLeft, CaretRight } from "@phosphor-icons/react/ssr";
import { iconSize } from "@/components/ui/icon";
import { MonthGrid } from "./month-grid";
import type { DaySummary } from "@/db/queries/entries";

function prevMonth(ym: string) {
  const [y, m] = ym.split("-").map(Number);
  return m === 1
    ? `${y - 1}-12`
    : `${y}-${String(m - 1).padStart(2, "0")}`;
}

function nextMonth(ym: string) {
  const [y, m] = ym.split("-").map(Number);
  return m === 12
    ? `${y + 1}-01`
    : `${y}-${String(m + 1).padStart(2, "0")}`;
}

function formatMonthTitle(ym: string) {
  const [year, month] = ym.split("-").map(Number);
  const raw = new Intl.DateTimeFormat("pt-BR", { month: "long", year: "numeric" })
    .format(new Date(year, month - 1, 1));
  return raw.charAt(0).toUpperCase() + raw.slice(1);
}

function splitCaption(full: string): { value: string; label: string | null } {
  const separator = " - ";
  const at = full.indexOf(separator);
  if (at === -1) return { value: full, label: null };
  return { value: full.slice(0, at), label: full.slice(at + separator.length) };
}

interface CalendarViewProps {
  initialSummary: Record<string, DaySummary>;
  today: string;
  sma7Caption: string;
  exerciseCaption: string;
}

export function CalendarView({
  initialSummary,
  today,
  sma7Caption,
  exerciseCaption,
}: CalendarViewProps) {
  const currentMonth = today.slice(0, 7);
  const [month, setMonth] = useState(currentMonth);
  const [summaries, setSummaries] = useState<Record<string, Record<string, DaySummary>>>({
    [currentMonth]: initialSummary,
  });

  useEffect(() => {
    fetch(`/api/calendar/${currentMonth}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data) setSummaries((prev) => ({ ...prev, [currentMonth]: data }));
      })
      .catch(() => {});
  }, [currentMonth]);

  async function navigate(target: string) {
    setMonth(target);
    if (!summaries[target] || target === currentMonth) {
      const res = await fetch(`/api/calendar/${target}`);
      if (res.ok) {
        const data = await res.json();
        setSummaries((prev) => ({ ...prev, [target]: data }));
      }
    }
  }

  const isCurrentMonth = month === currentMonth;
  const title = formatMonthTitle(month);
  const sma = splitCaption(sma7Caption);
  const exercise = splitCaption(exerciseCaption);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={() => navigate(prevMonth(month))}
          aria-label="Mês anterior"
          className="grid size-10 place-items-center rounded-lg bg-secondary outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring/40"
        >
          <CaretLeft size={iconSize.md} weight="bold" aria-hidden />
        </button>
        <h2 className="text-base font-semibold">{title}</h2>
        <button
          type="button"
          onClick={() => navigate(nextMonth(month))}
          disabled={isCurrentMonth}
          aria-label="Próximo mês"
          className="grid size-10 place-items-center rounded-lg bg-secondary outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring/40 disabled:pointer-events-none disabled:opacity-30"
        >
          <CaretRight size={iconSize.md} weight="bold" aria-hidden />
        </button>
      </div>

      <div>
        <MonthGrid
          month={month}
          summary={summaries[month] ?? {}}
          today={today}
        />
        <div className="grid grid-cols-2 gap-x-4 pt-1">
          <div className="min-w-0 text-center">
            <p className="text-metric tabular-nums leading-none">{sma.value}</p>
            <p className="mt-1.5 text-xs text-muted-foreground">{sma.label}</p>
          </div>
          <div className="min-w-0 text-center">
            <p className="text-metric tabular-nums leading-none">{exercise.value}</p>
            <p className="mt-1.5 text-xs text-muted-foreground">
              {exercise.label ?? "\u00a0"}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
