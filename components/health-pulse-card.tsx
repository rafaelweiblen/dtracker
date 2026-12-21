import type { ReactNode } from "react";
import { Heart, Moon, PersonSimpleWalk, Flame } from "@phosphor-icons/react/ssr";
import { iconSize } from "@/components/ui/icon";
import {
  formatHrRange,
  formatKcal,
  formatSessionClock,
  formatSleepMinutes,
  formatSteps,
  shouldSuggestMiFitness,
  type HealthPulseView,
} from "@/lib/health-pulse-format";

export function HealthPulseCard({
  view,
}: {
  view: HealthPulseView | null;
}) {
  const empty = !view;
  const suggest = shouldSuggestMiFitness(view);

  return (
    <section className="rounded-2xl border border-border bg-card p-4">
      <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
        Pulseira
      </p>
      {empty ? (
        <p className="mt-3 text-sm text-muted-foreground">
          Sem dados da pulseira neste dia.
        </p>
      ) : (
        <div className="mt-3 grid grid-cols-2 gap-3">
          <Metric
            icon={<PersonSimpleWalk size={iconSize.md} />}
            label="Passos"
            value={formatSteps(view.steps)}
          />
          <Metric
            icon={<Flame size={iconSize.md} />}
            label="Activo"
            value={formatKcal(view.activeKcal)}
          />
          <Metric
            icon={<Moon size={iconSize.md} />}
            label="Sono"
            value={formatSleepMinutes(view.sleepMinutes)}
          />
          <Metric
            icon={<Heart size={iconSize.md} />}
            label="FC"
            value={formatHrRange(view.hrMinBpm, view.hrMaxBpm)}
          />
        </div>
      )}
      {view && view.sessions.length > 0 ? (
        <ul className="mt-3 space-y-1 border-t border-border pt-3">
          {view.sessions.map((s) => (
            <li
              key={s.recordId || `${s.start}-${s.minutes}`}
              className="text-sm text-muted-foreground"
            >
              {formatSessionClock(s.start)} · {Math.round(s.minutes)} min
            </li>
          ))}
        </ul>
      ) : null}
      {suggest ? (
        <p className="mt-3 text-xs text-muted-foreground">
          Abre o Mi Fitness um minuto e depois o HC Dump para sincronizar.
        </p>
      ) : null}
    </section>
  );
}

function Metric({
  icon,
  label,
  value,
}: {
  icon: ReactNode;
  label: string;
  value: string | null;
}) {
  return (
    <div className="flex flex-col gap-1">
      <span className="flex items-center gap-1 text-[10px] uppercase tracking-wider text-muted-foreground">
        <span className="text-primary" aria-hidden>
          {icon}
        </span>
        {label}
      </span>
      <span className="text-sm font-semibold tabular-nums text-foreground">
        {value ?? "—"}
      </span>
    </div>
  );
}
