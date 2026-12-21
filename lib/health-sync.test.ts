import { describe, expect, it } from "vitest";
import { HEALTH_SOURCE_MI_FITNESS } from "@/db/schema";
import {
  HEALTH_SYNC_MAX_DAYS,
  HEALTH_SYNC_TIMEZONE,
  HealthSyncError,
  parseHealthSyncPayload,
} from "./health-sync";

const day = {
  date: "2026-12-11",
  source: HEALTH_SOURCE_MI_FITNESS,
  steps: 2371,
  activeKcal: 783,
  hrMinBpm: 62,
  hrMaxBpm: 140,
  sleepMinutes: 509,
  sleepLightMinutes: 429,
  sleepDeepMinutes: 121,
  sleepAwakeMinutes: 1,
  sleepNapMinutes: 36,
  sessions: [
    {
      recordId: "ex-1",
      start: "2026-12-11T21:11:00-03:00",
      end: "2026-12-11T21:45:00-03:00",
      minutes: 33.9,
      exerciseType: 9,
    },
  ],
  recordIds: ["ex-1", "sleep-1"],
};

const payload = {
  timezone: "America/Sao_Paulo",
  days: [day],
};

describe("parseHealthSyncPayload", () => {
  it("accepts a compact Mi Fitness day", () => {
    expect(parseHealthSyncPayload(payload)).toEqual(payload);
  });

  it("allows null metrics (no FC that day)", () => {
    const parsed = parseHealthSyncPayload({
      timezone: "America/Sao_Paulo",
      days: [
        {
          ...day,
          hrMinBpm: null,
          hrMaxBpm: null,
        },
      ],
    });
    expect(parsed.days[0].hrMinBpm).toBeNull();
    expect(parsed.days[0].hrMaxBpm).toBeNull();
  });

  it("rejects Google Fit origin", () => {
    expect(() =>
      parseHealthSyncPayload({
        ...payload,
        days: [{ ...day, source: "com.google.android.apps.fitness" }],
      })
    ).toThrow(HealthSyncError);
  });

  it("rejects raw heart-rate samples", () => {
    expect(() =>
      parseHealthSyncPayload({
        ...payload,
        days: [{ ...day, samples: [{ bpm: 80 }] }],
      })
    ).toThrow(/samples/i);
  });

  it("rejects more than HEALTH_SYNC_MAX_DAYS", () => {
    const days = Array.from({ length: HEALTH_SYNC_MAX_DAYS + 1 }, (_, i) => ({
      ...day,
      date: `2026-12-${String(i + 1).padStart(2, "0")}`,
    }));
    expect(() =>
      parseHealthSyncPayload({ timezone: "America/Sao_Paulo", days })
    ).toThrow(/too many days/i);
  });

  it("rejects invalid date", () => {
    expect(() =>
      parseHealthSyncPayload({
        ...payload,
        days: [{ ...day, date: "11/12/2026" }],
      })
    ).toThrow(/date/i);
  });

  it("rejects timezone other than America/Sao_Paulo", () => {
    expect(() =>
      parseHealthSyncPayload({ ...payload, timezone: "UTC" })
    ).toThrow(/timezone/i);
  });

  it("rejects empty days", () => {
    expect(() =>
      parseHealthSyncPayload({ timezone: HEALTH_SYNC_TIMEZONE, days: [] })
    ).toThrow(/days/i);
  });
});
