import Link from "next/link";
import { cn } from "@/lib/utils";
import { buildSevenDayDates } from "@/lib/weight-seven-day-chart";

const WEEKDAYS = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];

function hrefFor(date: string, today: string) {
  return date === today ? "/home" : `/day/${date}`;
}

export function WeekStrip({
  today,
  selected,
  markedDates = [],
  endDate,
  hrefForDate,
}: {
  today: string;
  selected: string;
  markedDates?: string[];
  endDate?: string;
  hrefForDate?: (date: string) => string;
}) {
  const days = buildSevenDayDates(endDate ?? today);
  const marked = new Set(markedDates);

  return (
    <div
      className="mt-4 flex gap-2 overflow-x-auto pb-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      role="list"
      aria-label="Últimos 7 dias"
    >
      {days.map((date) => {
        const dt = new Date(`${date}T12:00:00`);
        const selectedDay = date === selected;
        const isToday = date === today;
        return (
          <Link
            key={date}
            href={hrefForDate ? hrefForDate(date) : hrefFor(date, today)}
            role="listitem"
            aria-current={selectedDay ? "date" : undefined}
            className={cn(
              "flex h-14 w-11 shrink-0 flex-col items-center justify-center gap-0.5 rounded-xl text-[10px] font-medium uppercase tracking-wide outline-none focus-visible:ring-2 focus-visible:ring-ring",
              selectedDay
                ? "bg-primary text-primary-foreground glow-crimson"
                : "bg-secondary text-muted-foreground",
              isToday && !selectedDay && "ring-1 ring-primary"
            )}
          >
            <span>{WEEKDAYS[dt.getDay()]}</span>
            <span
              className={cn(
                "text-base font-bold tabular-nums leading-none",
                selectedDay ? "text-primary-foreground" : "text-foreground"
              )}
            >
              {dt.getDate()}
            </span>
            {marked.has(date) && !selectedDay ? (
              <span className="size-1 rounded-full bg-primary" aria-hidden />
            ) : (
              <span className="size-1" aria-hidden />
            )}
          </Link>
        );
      })}
    </div>
  );
}
