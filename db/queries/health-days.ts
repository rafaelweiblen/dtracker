import { randomUUID } from "crypto";
import { and, asc, eq, gte, lte } from "drizzle-orm";
import { db } from "@/db";
import { healthDays, type HealthDay } from "@/db/schema";
import type { HealthDayInput } from "@/lib/health-sync";

export async function upsertHealthDays(
  userId: string,
  days: HealthDayInput[]
): Promise<{ id: string; date: string }[]> {
  const now = new Date();
  const out: { id: string; date: string }[] = [];

  for (const day of days) {
    const [row] = await db
      .insert(healthDays)
      .values({
        id: randomUUID(),
        userId,
        date: day.date,
        source: day.source,
        steps: day.steps,
        activeKcal: day.activeKcal,
        hrMinBpm: day.hrMinBpm,
        hrMaxBpm: day.hrMaxBpm,
        sleepMinutes: day.sleepMinutes,
        sleepLightMinutes: day.sleepLightMinutes,
        sleepDeepMinutes: day.sleepDeepMinutes,
        sleepAwakeMinutes: day.sleepAwakeMinutes,
        sleepNapMinutes: day.sleepNapMinutes,
        sessionsJson: JSON.stringify(day.sessions),
        recordIdsJson: JSON.stringify(day.recordIds),
        syncedAt: now,
      })
      .onConflictDoUpdate({
        target: [healthDays.userId, healthDays.date, healthDays.source],
        set: {
          steps: day.steps,
          activeKcal: day.activeKcal,
          hrMinBpm: day.hrMinBpm,
          hrMaxBpm: day.hrMaxBpm,
          sleepMinutes: day.sleepMinutes,
          sleepLightMinutes: day.sleepLightMinutes,
          sleepDeepMinutes: day.sleepDeepMinutes,
          sleepAwakeMinutes: day.sleepAwakeMinutes,
          sleepNapMinutes: day.sleepNapMinutes,
          sessionsJson: JSON.stringify(day.sessions),
          recordIdsJson: JSON.stringify(day.recordIds),
          syncedAt: now,
        },
      })
      .returning({ id: healthDays.id, date: healthDays.date });

    if (row) out.push(row);
  }

  return out;
}

export async function getHealthDay(
  userId: string,
  date: string
): Promise<HealthDay | null> {
  const [row] = await db
    .select()
    .from(healthDays)
    .where(and(eq(healthDays.userId, userId), eq(healthDays.date, date)))
    .limit(1);
  return row ?? null;
}

export async function getHealthDaysBetween(
  userId: string,
  from: string,
  to: string
): Promise<HealthDay[]> {
  return db
    .select()
    .from(healthDays)
    .where(
      and(
        eq(healthDays.userId, userId),
        gte(healthDays.date, from),
        lte(healthDays.date, to)
      )
    )
    .orderBy(asc(healthDays.date));
}
