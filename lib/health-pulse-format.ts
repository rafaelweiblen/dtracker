import type { HealthSessionInput } from "@/lib/health-sync";

export type HealthPulseView = {
  steps: number | null;
  activeKcal: number | null;
  hrMinBpm: number | null;
  hrMaxBpm: number | null;
  sleepMinutes: number | null;
  sessions: HealthSessionInput[];
};

export function parseHealthSessionsJson(raw: string): HealthSessionInput[] {
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((item): item is HealthSessionInput => {
      if (!item || typeof item !== "object") return false;
      const s = item as Record<string, unknown>;
      return (
        typeof s.start === "string" &&
        typeof s.minutes === "number" &&
        Number.isFinite(s.minutes)
      );
    }) as HealthSessionInput[];
  } catch {
    return [];
  }
}

export function formatSteps(steps: number | null): string | null {
  if (steps == null) return null;
  return steps.toLocaleString("pt-BR");
}

export function formatKcal(kcal: number | null): string | null {
  if (kcal == null) return null;
  return `${Math.round(kcal).toLocaleString("pt-BR")} kcal`;
}

export function formatSleepMinutes(minutes: number | null): string | null {
  if (minutes == null) return null;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (h === 0) return `${m} min`;
  return `${h} h ${m.toString().padStart(2, "0")} min`;
}

export function formatHrRange(
  minBpm: number | null,
  maxBpm: number | null
): string | null {
  if (minBpm == null && maxBpm == null) return null;
  if (minBpm != null && maxBpm != null) return `${minBpm}–${maxBpm} bpm`;
  return `${minBpm ?? maxBpm} bpm`;
}

export function formatSessionClock(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleTimeString("pt-BR", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
}

export function shouldSuggestMiFitness(view: HealthPulseView | null): boolean {
  if (!view) return false;
  return view.steps == null && view.sleepMinutes == null;
}

export function healthDayToView(row: {
  steps: number | null;
  activeKcal: number | null;
  hrMinBpm: number | null;
  hrMaxBpm: number | null;
  sleepMinutes: number | null;
  sessionsJson: string;
} | null): HealthPulseView | null {
  if (!row) return null;
  return {
    steps: row.steps,
    activeKcal: row.activeKcal,
    hrMinBpm: row.hrMinBpm,
    hrMaxBpm: row.hrMaxBpm,
    sleepMinutes: row.sleepMinutes,
    sessions: parseHealthSessionsJson(row.sessionsJson),
  };
}
