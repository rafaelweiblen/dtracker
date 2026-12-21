import type { ReactNode } from "react";
import Link from "next/link";
import { formatSleepMinutes, formatSteps } from "@/lib/health-pulse-format";
import {
  healthDayHref,
  type HealthPeriod,
  type HealthTrendView,
} from "@/lib/health-trend";
import { cn } from "@/lib/utils";

export function HealthTrendCharts({
  view,
  period,
  endDate,
}: {
  view: HealthTrendView;
  period: HealthPeriod;
  endDate: string;
}) {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap gap-2">
        {(
          [
            ["7d", "7 dias"],
            ["14d", "14 dias"],
          ] as const
        ).map(([id, label]) => (
          <Link
            key={id}
            href={`/health/trend?date=${endDate}&period=${id}`}
            className={cn(
              "inline-flex h-8 items-center rounded-full px-3 text-xs font-medium",
              period === id
                ? "bg-primary text-primary-foreground glow-crimson"
                : "bg-secondary text-foreground"
            )}
          >
            {label}
          </Link>
        ))}
      </div>

      <div className="grid grid-cols-3 gap-2">
        <Kpi label="Média passos" value={formatSteps(view.avgSteps) ?? "—"} />
        <Kpi
          label="Média sono"
          value={formatSleepMinutes(view.avgSleep) ?? "—"}
        />
        <Kpi
          label="Total treino"
          value={view.totalTrain > 0 ? `${Math.round(view.totalTrain)} min` : "—"}
        />
      </div>

      <ChartCard title="Passos por dia">
        <div className="flex h-44 items-end gap-0.5">
          {view.days.map((d) => (
            <BarCol
              key={d.date}
              href={healthDayHref(d.date)}
              label={`${d.date} ${formatSteps(d.steps) ?? "sem dados"}`}
              value={d.stepsLabel}
              weekday={d.weekday}
              day={d.date.slice(8)}
            >
              <span
                className={cn(
                  "w-full max-w-[18px] rounded-t",
                  d.steps == null ? "bg-secondary" : "bg-primary"
                )}
                style={{ height: d.steps == null ? 8 : `${d.stepsPct}%` }}
              />
            </BarCol>
          ))}
        </div>
      </ChartCard>

      <ChartCard title="Sono da noite">
        <div className="flex h-44 items-end gap-0.5">
          {view.days.map((d) => (
            <BarCol
              key={d.date}
              href={healthDayHref(d.date)}
              label={`${d.date} ${formatSleepMinutes(d.sleepMinutes) ?? "sem dados"}`}
              value={d.sleepLabel}
              weekday={d.weekday}
              day={d.date.slice(8)}
            >
              {d.sleepStack == null ? (
                <span
                  className="h-2 w-full max-w-[18px] rounded-t bg-secondary"
                />
              ) : (
                <span
                  className="flex w-full max-w-[18px] flex-col-reverse overflow-hidden rounded-t"
                  style={{ height: `${d.sleepPct}%` }}
                >
                  <span
                    className="min-h-0 w-full bg-primary"
                    style={{ flex: d.sleepStack.deep }}
                  />
                  <span
                    className="min-h-0 w-full bg-[#5b5b6a]"
                    style={{ flex: d.sleepStack.light }}
                  />
                </span>
              )}
            </BarCol>
          ))}
        </div>
        <div className="mt-2 flex gap-4 text-[10px] text-muted-foreground">
          <span className="inline-flex items-center gap-1.5">
            <span className="size-2 rounded-sm bg-[#5b5b6a]" aria-hidden />
            Leve
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="size-2 rounded-sm bg-primary" aria-hidden />
            Fundo
          </span>
        </div>
      </ChartCard>

      <ChartCard title={view.compact ? "Minutos de treino" : "Treino da pulseira"}>
        <div className="flex h-44 items-end gap-0.5">
          {view.days.map((d) => (
            <BarCol
              key={d.date}
              href={healthDayHref(d.date)}
              label={`${d.date} ${d.trainMinutes > 0 ? `${Math.round(d.trainMinutes)} min` : "sem treino da pulseira"}`}
              value={d.trainLabel}
              weekday={d.weekday}
              day={d.date.slice(8)}
            >
              <span
                className={cn(
                  "w-full max-w-[18px] rounded-t",
                  d.trainMinutes <= 0 ? "bg-secondary" : "bg-[#ff6b6b]"
                )}
                style={{
                  height: d.trainMinutes <= 0 ? 8 : `${d.trainPct}%`,
                }}
              />
            </BarCol>
          ))}
        </div>
        <p className="mt-2 text-[10px] text-muted-foreground">
          Só o que a pulseira gravou. O 💪 da home não entra.
        </p>
      </ChartCard>
    </div>
  );
}

function Kpi({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0 rounded-2xl border border-border bg-card p-2.5">
      <p className="text-[10px] font-medium uppercase tracking-wide text-muted-foreground">
        {label}
      </p>
      <p className="mt-2 text-base font-bold tabular-nums leading-tight">
        {value}
      </p>
    </div>
  );
}

function ChartCard({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-border bg-card px-3 pb-3 pt-4">
      <p className="mb-2 px-1 text-xs text-muted-foreground">{title}</p>
      {children}
    </div>
  );
}

function BarCol({
  href,
  label,
  value,
  weekday,
  day,
  children,
}: {
  href: string;
  label: string;
  value: string;
  weekday: string;
  day: string;
  children: ReactNode;
}) {
  return (
    <Link
      href={href}
      aria-label={label}
      className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-0.5 outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <span className="max-w-full overflow-hidden text-center text-[8px] font-semibold tabular-nums leading-tight whitespace-nowrap text-foreground">
        {value}
      </span>
      <span className="flex min-h-0 w-full flex-1 flex-col items-center justify-end">
        {children}
      </span>
      <span className="flex flex-col items-center text-[9px] tabular-nums leading-tight text-muted-foreground">
        <span className="text-[8px] font-semibold uppercase">{weekday}</span>
        {day}
      </span>
    </Link>
  );
}
