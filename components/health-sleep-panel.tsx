import {
  formatSleepMinutes,
  type HealthPulseView,
} from "@/lib/health-pulse-format";

export function HealthSleepPanel({ view }: { view: HealthPulseView | null }) {
  const light = view?.sleepLightMinutes ?? 0;
  const deep = view?.sleepDeepMinutes ?? 0;
  const total = light + deep;

  return (
    <section className="mt-6">
      <div className="mb-3 flex items-baseline justify-between">
        <h2 className="text-[22px] font-semibold tracking-tight">Sono</h2>
        <span className="text-xs text-muted-foreground">
          {formatSleepMinutes(view?.sleepMinutes ?? null) ?? "sem dados"}
        </span>
      </div>
      {view?.sleepMinutes == null ? (
        <div className="rounded-2xl border border-dashed border-border px-4 py-6 text-sm text-muted-foreground">
          Sem sono neste dia. A pulseira só envia a noite depois de acordares.
        </div>
      ) : (
        <>
          {total > 0 ? (
            <div
              className="flex h-2.5 overflow-hidden rounded-full bg-secondary"
              aria-hidden
            >
              <span
                className="bg-[#5b5b6a]"
                style={{ flex: Math.max(light, 1) }}
              />
              <span
                className="bg-primary"
                style={{ flex: Math.max(deep, 1) }}
              />
            </div>
          ) : null}
          <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[10px] text-muted-foreground">
            <span className="inline-flex items-center gap-1.5">
              <span className="size-2 rounded-sm bg-[#5b5b6a]" aria-hidden />
              Leve {formatSleepMinutes(view.sleepLightMinutes) ?? "—"}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="size-2 rounded-sm bg-primary" aria-hidden />
              Fundo {formatSleepMinutes(view.sleepDeepMinutes) ?? "—"}
            </span>
            {view.sleepNapMinutes ? (
              <span>
                Sesta {formatSleepMinutes(view.sleepNapMinutes)}
              </span>
            ) : null}
          </div>
        </>
      )}
    </section>
  );
}
