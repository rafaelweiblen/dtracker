import { Watch } from "@phosphor-icons/react/ssr";
import { IconBubble, iconSize } from "@/components/ui/icon";
import {
  formatSessionClock,
  sessionTitle,
  type HealthPulseView,
} from "@/lib/health-pulse-format";

export function HealthSessionsList({ view }: { view: HealthPulseView | null }) {
  const sessions = view?.sessions ?? [];
  return (
    <section className="mt-6">
      <div className="mb-2 flex items-baseline justify-between">
        <h2 className="text-[22px] font-semibold tracking-tight">
          Treinos da pulseira
        </h2>
        <span className="text-xs text-muted-foreground">{sessions.length}</span>
      </div>
      <p className="mb-3 text-xs text-muted-foreground">
        Detectados pela Mi Band. Não são o 💪 manual.
      </p>
      {sessions.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border px-4 py-6 text-sm text-muted-foreground">
          Nenhum treino da pulseira neste dia. O 💪 continua a ser o tap
          manual.
        </div>
      ) : (
        <ul className="flex flex-col gap-2">
          {sessions.map((s) => (
            <li
              key={s.recordId || `${s.start}-${s.minutes}`}
              className="grid grid-cols-[40px_1fr] items-center gap-3 rounded-2xl border border-border bg-card px-4 py-3"
            >
              <IconBubble>
                <Watch size={iconSize.md} />
              </IconBubble>
              <div>
                <p className="text-base font-semibold">
                  {sessionTitle(s.exerciseType)}
                </p>
                <p className="text-xs text-muted-foreground">
                  {formatSessionClock(s.start)} · {Math.round(s.minutes)} min
                </p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
