import Link from "next/link";
import { CaretRight, Flame, Heart, Moon, PersonSimpleWalk } from "@phosphor-icons/react/ssr";
import { iconSize } from "@/components/ui/icon";
import { cn } from "@/lib/utils";
import {
  formatHrRange,
  formatKcal,
  formatMetricOrEmpty,
  formatSleepMinutes,
  formatSteps,
  shouldSuggestMiFitness,
  type HealthPulseView,
} from "@/lib/health-pulse-format";
import { healthDayHref } from "@/lib/health-trend";

export function HealthPulseCard({
  view,
  date,
}: {
  view: HealthPulseView | null;
  date: string;
}) {
  const href = healthDayHref(date);
  const suggest = shouldSuggestMiFitness(view);
  const tiles = [
    {
      label: "Passos",
      value: formatMetricOrEmpty(formatSteps(view?.steps ?? null)),
      empty: view?.steps == null,
      icon: PersonSimpleWalk,
    },
    {
      label: "Calorias",
      value: formatMetricOrEmpty(formatKcal(view?.activeKcal ?? null)),
      empty: view?.activeKcal == null,
      icon: Flame,
    },
    {
      label: "Sono",
      value: formatMetricOrEmpty(formatSleepMinutes(view?.sleepMinutes ?? null)),
      empty: view?.sleepMinutes == null,
      icon: Moon,
    },
    {
      label: "Pulso",
      value: formatMetricOrEmpty(
        formatHrRange(view?.hrMinBpm ?? null, view?.hrMaxBpm ?? null)
      ),
      empty: view?.hrMinBpm == null && view?.hrMaxBpm == null,
      icon: Heart,
    },
  ];

  return (
    <section>
      <Link
        href={href}
        className="mb-2 flex items-center justify-between outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
          Pulseira
        </p>
        <CaretRight
          size={iconSize.sm}
          className="text-muted-foreground"
          aria-hidden
        />
      </Link>
      <div className="grid grid-cols-2 gap-2">
        {tiles.map((t) => {
          const Icon = t.icon;
          return (
            <Link
              key={t.label}
              href={href}
              className="rounded-2xl border border-border bg-card p-3.5 outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <span className="flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                <Icon
                  size={iconSize.sm}
                  className="text-primary"
                  aria-hidden
                />
                {t.label}
              </span>
              <span
                className={cn(
                  "mt-2 block font-semibold tabular-nums leading-tight",
                  t.empty
                    ? "text-sm text-muted-foreground"
                    : "text-lg text-foreground"
                )}
              >
                {t.value}
              </span>
            </Link>
          );
        })}
      </div>
      {suggest ? (
        <p className="mt-3 text-xs text-muted-foreground">
          Abre o Mi Fitness um minuto e depois o HC Dump para sincronizar.
        </p>
      ) : null}
    </section>
  );
}
