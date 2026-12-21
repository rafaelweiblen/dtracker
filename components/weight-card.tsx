import Link from "next/link";
import { Scales, PencilSimple } from "@phosphor-icons/react/ssr";
import { iconSize } from "@/components/ui/icon";
import { cn } from "@/lib/utils";

interface WeightCardProps {
  weight: number | null;
  previousWeight: number | null;
  onEdit?: () => void;
  isToday?: boolean;
}

export function WeightCard({
  weight,
  previousWeight,
  onEdit,
  isToday = true,
}: WeightCardProps) {
  const hasToday = weight != null;
  const isStale = !hasToday && previousWeight != null;
  const displayWeight = hasToday ? weight : previousWeight;
  const diff = hasToday && previousWeight != null ? weight - previousWeight : null;

  return (
    <div className="flex min-h-[5.5rem] flex-col justify-between rounded-2xl border border-border bg-card p-3.5">
      <div className="flex items-start justify-between gap-2">
        <Link
          href="/weight"
          className="flex min-w-0 items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground active:opacity-75"
        >
          <Scales size={iconSize.sm} weight="fill" className="shrink-0 text-primary" aria-hidden />
          Peso
        </Link>
        {(hasToday || isStale) && onEdit && (
          <button
            type="button"
            onClick={onEdit}
            aria-label="Editar peso"
            className="rounded-lg p-1 text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:opacity-75"
          >
            <PencilSimple size={iconSize.sm} weight="regular" aria-hidden />
          </button>
        )}
      </div>
      <Link href="/weight" className="mt-2 min-w-0 active:opacity-75">
        {displayWeight != null ? (
          <div className="flex items-baseline gap-1">
            <span
              className={cn(
                "text-metric tabular-nums text-foreground",
                isStale && "text-muted-foreground"
              )}
            >
              {displayWeight.toLocaleString("pt-BR", { maximumFractionDigits: 1 })}
            </span>
            <span className="text-xs text-muted-foreground">kg</span>
            {diff != null && Math.abs(diff) >= 0.05 && (
              <span
                className={cn(
                  "ml-1 text-[10px] font-semibold tabular-nums",
                  diff > 0 ? "text-destructive" : "text-success"
                )}
              >
                {diff > 0 ? "+" : ""}
                {diff.toFixed(1)}
              </span>
            )}
          </div>
        ) : (
          <span className="text-sm text-muted-foreground">—</span>
        )}
        <p className="mt-1 truncate text-xs text-muted-foreground">
          {hasToday
            ? isToday
              ? "peso de hoje"
              : "peso deste dia"
            : isStale
              ? isToday
                ? "último peso registrado"
                : "sem peso neste dia"
              : isToday
                ? "Toque em + para registrar"
                : "Toque em + para registrar"}
        </p>
      </Link>
    </div>
  );
}
