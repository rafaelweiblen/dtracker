import { db } from "@/db";
import { entries, weights } from "@/db/schema";
import type { Entry } from "@/db/schema";
import { and, eq, like, desc } from "drizzle-orm";

export async function getEntriesForDate(
  userId: string,
  date: string
): Promise<Entry[]> {
  return db
    .select()
    .from(entries)
    .where(and(eq(entries.userId, userId), eq(entries.date, date)));
}

// ---------- types ----------

export type DaySummary = {
  exerciseCount: number;
  waterCount: number;
  hasWeight: boolean;
};

export type Streaks = {
  exerciseStreak: number;
};

export type StreakRun = {
  startDate: string;
  endDate: string;
  length: number;
};

// ---------- pure helpers (exported for unit tests) ----------

export function computeMonthSummary(
  rows: Pick<Entry, "date" | "type">[]
): Record<string, DaySummary> {
  const summary: Record<string, DaySummary> = {};
  for (const row of rows) {
    if (!summary[row.date])
      summary[row.date] = {
        exerciseCount: 0,
        waterCount: 0,
        hasWeight: false,
      };
    if (row.type === "exercise") summary[row.date].exerciseCount++;
    else if (row.type === "water") summary[row.date].waterCount++;
  }
  return summary;
}

export function mergeWeightDatesIntoSummary(
  summary: Record<string, DaySummary>,
  weightDates: string[]
): Record<string, DaySummary> {
  const result = { ...summary };
  for (const date of weightDates) {
    const existing = result[date];
    if (existing) {
      result[date] = { ...existing, hasWeight: true };
    } else {
      result[date] = {
        exerciseCount: 0,
        waterCount: 0,
        hasWeight: true,
      };
    }
  }
  return result;
}

export function computeStreaks(
  rows: Pick<Entry, "date" | "type">[],
  today: string
): Streaks {
  const yesterday = isoOffset(today, -1);

  const exerciseDates = new Set(
    rows.filter((r) => r.type === "exercise").map((r) => r.date)
  );

  // Count consecutive exercise days ending today or yesterday
  let exerciseStreak = 0;
  let cursor = exerciseDates.has(today)
    ? today
    : exerciseDates.has(yesterday)
      ? yesterday
      : null;

  while (cursor && exerciseDates.has(cursor)) {
    exerciseStreak++;
    cursor = isoOffset(cursor, -1);
  }

  return { exerciseStreak };
}

export function computeStreakHistory(
  rows: Pick<Entry, "date" | "type">[],
  today: string
): StreakRun[] {
  const dates = [
    ...new Set(
      rows.filter((r) => r.type === "exercise").map((r) => r.date)
    ),
  ].sort();

  if (dates.length === 0) return [];

  const runs: StreakRun[] = [];
  let start = dates[0];
  let end = dates[0];

  for (let i = 1; i < dates.length; i++) {
    const expected = isoOffset(end, 1);
    if (dates[i] === expected) {
      end = dates[i];
    } else {
      runs.push({ startDate: start, endDate: end, length: daysBetween(start, end) + 1 });
      start = dates[i];
      end = dates[i];
    }
  }
  runs.push({ startDate: start, endDate: end, length: daysBetween(start, end) + 1 });

  // Active streak: ends today or yesterday — already included via date grouping
  // Sort by length desc, return top 3
  return runs.sort((a, b) => b.length - a.length).slice(0, 3);
}

function isoOffset(iso: string, days: number): string {
  const d = new Date(`${iso}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

function daysBetween(from: string, to: string): number {
  return Math.round(
    (Date.parse(`${to}T12:00:00Z`) - Date.parse(`${from}T12:00:00Z`)) /
      86_400_000
  );
}

// ---------- DB queries ----------

export async function getExerciseRecordDates(userId: string): Promise<string[]> {
  const rows = await db
    .select({ date: entries.date })
    .from(entries)
    .where(and(eq(entries.userId, userId), eq(entries.type, "exercise")));
  return rows.map((row) => row.date);
}

export async function getMonthSummary(
  userId: string,
  month: string
): Promise<Record<string, DaySummary>> {
  const rows = await db
    .select({ date: entries.date, type: entries.type })
    .from(entries)
    .where(and(eq(entries.userId, userId), like(entries.date, `${month}%`)));

  const weightRows = await db
    .select({ date: weights.date })
    .from(weights)
    .where(and(eq(weights.userId, userId), like(weights.date, `${month}%`)));

  const summary = computeMonthSummary(rows);
  return mergeWeightDatesIntoSummary(
    summary,
    weightRows.map((r) => r.date)
  );
}

export async function getStreaks(userId: string, today?: string): Promise<Streaks> {
  const rows = await db
    .select({ date: entries.date, type: entries.type })
    .from(entries)
    .where(eq(entries.userId, userId))
    .orderBy(desc(entries.date));

  const resolvedToday = today ?? new Date().toISOString().slice(0, 10);
  return computeStreaks(rows, resolvedToday);
}

export async function getStreakHistory(userId: string, today?: string): Promise<StreakRun[]> {
  const rows = await db
    .select({ date: entries.date, type: entries.type })
    .from(entries)
    .where(eq(entries.userId, userId))
    .orderBy(desc(entries.date));

  const resolvedToday = today ?? new Date().toISOString().slice(0, 10);
  return computeStreakHistory(rows, resolvedToday);
}
