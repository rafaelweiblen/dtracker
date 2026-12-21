import { addDaysIso } from "@/lib/weight-seven-day-chart";

export type HealthPeriod = "7d" | "14d";

export type HealthTrendRow = {
  date: string;
  steps: number | null;
  sleepMinutes: number | null;
  sleepLightMinutes: number | null;
  sleepDeepMinutes: number | null;
  sessions: { minutes: number }[];
};

export type SleepStack = { light: number; deep: number };

export type HealthTrendDay = {
  date: string;
  weekday: string;
  steps: number | null;
  stepsLabel: string;
  stepsPct: number;
  sleepMinutes: number | null;
  sleepLabel: string;
  sleepStack: SleepStack | null;
  sleepPct: number;
  trainMinutes: number;
  trainLabel: string;
  trainPct: number;
};

export type HealthTrendView = {
  dates: string[];
  compact: boolean;
  avgSteps: number | null;
  avgSleep: number | null;
  totalTrain: number;
  days: HealthTrendDay[];
};

const WEEKDAY_LETTERS = ["D", "S", "T", "Q", "Q", "S", "S"];

export function clampTrendEnd(endDate: string, today: string): string {
  return endDate <= today ? endDate : today;
}

export function dateRangeEnding(endDate: string, span: number): string[] {
  return Array.from({ length: span }, (_, i) =>
    addDaysIso(endDate, i - (span - 1))
  );
}

export function weekdayLetter(date: string): string {
  const day = new Date(`${date}T12:00:00`).getDay();
  return WEEKDAY_LETTERS[day] ?? "";
}

export function sessionMinutes(sessions: { minutes: number }[]): number {
  return sessions.reduce((n, s) => n + s.minutes, 0);
}

export function averagePresent(values: Array<number | null>): number | null {
  const nums = values.filter((n): n is number => n != null);
  if (nums.length === 0) return null;
  return Math.round(nums.reduce((a, b) => a + b, 0) / nums.length);
}

export function formatBarSteps(n: number | null, compact: boolean): string {
  if (n == null) return "—";
  if (compact && n >= 1000) {
    return `${(n / 1000).toLocaleString("pt-BR", { maximumFractionDigits: 1 })}k`;
  }
  return n.toLocaleString("pt-BR");
}

export function formatBarSleep(minutes: number | null): string {
  if (minutes == null) return "—";
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return `${h}h${m.toString().padStart(2, "0")}`;
}

export function formatBarTrain(minutes: number, compact: boolean): string {
  if (minutes <= 0) return "—";
  const n = Math.round(minutes);
  return compact ? `${n}` : `${n} min`;
}

export function barPercent(value: number | null, max: number): number {
  if (value == null || value <= 0) return 0;
  const cap = Math.max(max, 1);
  return Math.max(8, (value / cap) * 100);
}

export function sleepStackSegments(
  sleepMinutes: number | null,
  light: number | null,
  deep: number | null
): SleepStack | null {
  if (sleepMinutes == null) return null;
  return {
    deep: Math.max(deep ?? 0, 1),
    light: Math.max(light ?? 0, 1),
  };
}

export function periodSpan(period: HealthPeriod): 7 | 14 {
  return period === "14d" ? 14 : 7;
}

export function healthDayHref(date: string): string {
  return `/health/${date}`;
}

export function healthTrendHref(date: string, period: HealthPeriod): string {
  const q = new URLSearchParams({ date, period });
  return `/health/trend?${q.toString()}`;
}

export function buildHealthTrend(
  endDate: string,
  period: HealthPeriod,
  rows: HealthTrendRow[]
): HealthTrendView {
  const span = periodSpan(period);
  const compact = period === "14d";
  const dates = dateRangeEnding(endDate, span);
  const byDate = Object.fromEntries(rows.map((r) => [r.date, r]));
  const days: HealthTrendDay[] = dates.map((date) => {
    const row = byDate[date];
    const steps = row?.steps ?? null;
    const sleepMinutes = row?.sleepMinutes ?? null;
    const trainMinutes = sessionMinutes(row?.sessions ?? []);
    return {
      date,
      weekday: weekdayLetter(date),
      steps,
      stepsLabel: formatBarSteps(steps, compact),
      stepsPct: 0,
      sleepMinutes,
      sleepLabel: formatBarSleep(sleepMinutes),
      sleepStack: sleepStackSegments(
        sleepMinutes,
        row?.sleepLightMinutes ?? null,
        row?.sleepDeepMinutes ?? null
      ),
      sleepPct: 0,
      trainMinutes,
      trainLabel: formatBarTrain(trainMinutes, compact),
      trainPct: 0,
    };
  });
  const maxSteps = Math.max(1, ...days.map((d) => d.steps ?? 0));
  const maxSleep = Math.max(1, ...days.map((d) => d.sleepMinutes ?? 0));
  const maxTrain = Math.max(1, ...days.map((d) => d.trainMinutes));
  for (const day of days) {
    day.stepsPct = barPercent(day.steps, maxSteps);
    day.sleepPct = barPercent(day.sleepMinutes, maxSleep);
    day.trainPct = barPercent(day.trainMinutes, maxTrain);
  }
  return {
    dates,
    compact,
    avgSteps: averagePresent(days.map((d) => d.steps)),
    avgSleep: averagePresent(days.map((d) => d.sleepMinutes)),
    totalTrain: days.reduce((n, d) => n + d.trainMinutes, 0),
    days,
  };
}
