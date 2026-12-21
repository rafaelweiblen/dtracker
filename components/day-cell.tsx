import Link from "next/link";
import { cn } from "@/lib/utils";

export interface DayCellProps {
  date: string; // YYYY-MM-DD
  hasExercise: boolean;
  hasWater: boolean;
  hasWeight: boolean;
  isToday: boolean;
  isFuture: boolean;
}

function linkAriaLabel(
  date: string,
  hasExercise: boolean,
  hasWater: boolean,
  hasWeight: boolean
): string {
  const long = new Intl.DateTimeFormat("pt-BR", {
    weekday: "long",
    day: "numeric",
    month: "long",
  }).format(new Date(`${date}T12:00:00`));
  const bits: string[] = [];
  if (hasExercise) bits.push("exercício registado");
  if (hasWater) bits.push("água registada");
  if (hasWeight) bits.push("peso registado");
  const detail = bits.length ? `. ${bits.join("; ")}` : "";
  return `Ver registros de ${long}${detail}`;
}

export function DayCell({
  date,
  hasExercise,
  hasWater,
  hasWeight,
  isToday,
  isFuture,
}: DayCellProps) {
  const day = parseInt(date.slice(8), 10);
  const hasAnyMarker = hasExercise || hasWater || hasWeight;

  const inner = (
    <div
      className={cn(
        "flex size-10 flex-col items-center justify-center gap-0.5 rounded-full text-sm",
        isToday && "bg-primary font-semibold text-primary-foreground glow-crimson",
        isFuture && "opacity-40"
      )}
    >
      <span>{day}</span>
      <div className="flex gap-0.5">
        {hasExercise && (
          <span
            className={`size-1.5 rounded-full ${isToday ? "bg-primary-foreground" : "bg-primary"}`}
            aria-hidden
          />
        )}
        {hasWater && (
          <span className="size-1.5 rounded-full bg-sky-500" aria-hidden />
        )}
        {hasWeight && (
          <span className="size-1.5 rounded-full bg-amber-400" aria-hidden />
        )}
        {!hasAnyMarker && <span className="size-1.5" />}
      </div>
    </div>
  );

  if (isFuture) return <div>{inner}</div>;

  return (
    <Link
      href={`/day/${date}`}
      aria-label={linkAriaLabel(
        date,
        hasExercise,
        hasWater,
        hasWeight
      )}
      className="block rounded-lg hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
    >
      {inner}
    </Link>
  );
}
