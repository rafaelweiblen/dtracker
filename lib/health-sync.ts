import { HEALTH_SOURCE_MI_FITNESS } from "@/db/schema";

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
export const HEALTH_SYNC_MAX_DAYS = 7;
export const HEALTH_SYNC_TIMEZONE = "America/Sao_Paulo";

export class HealthSyncError extends Error {
  constructor(
    message: string,
    readonly status: number = 400
  ) {
    super(message);
    this.name = "HealthSyncError";
  }
}

export type HealthSessionInput = {
  recordId: string;
  start: string;
  end: string;
  minutes: number;
  exerciseType: number;
};

export type HealthDayInput = {
  date: string;
  source: string;
  steps: number | null;
  activeKcal: number | null;
  hrMinBpm: number | null;
  hrMaxBpm: number | null;
  sleepMinutes: number | null;
  sleepLightMinutes: number | null;
  sleepDeepMinutes: number | null;
  sleepAwakeMinutes: number | null;
  sleepNapMinutes: number | null;
  sessions: HealthSessionInput[];
  recordIds: string[];
};

export type HealthSyncPayload = {
  timezone: string;
  days: HealthDayInput[];
};

const FORBIDDEN_KEYS = new Set(["samples", "deltas"]);

function hasForbiddenKey(value: unknown): boolean {
  if (Array.isArray(value)) return value.some(hasForbiddenKey);
  if (value && typeof value === "object") {
    for (const [key, child] of Object.entries(value)) {
      if (FORBIDDEN_KEYS.has(key)) return true;
      if (hasForbiddenKey(child)) return true;
    }
  }
  return false;
}

function optionalNumber(raw: unknown, field: string): number | null {
  if (raw == null) return null;
  if (typeof raw !== "number" || !Number.isFinite(raw)) {
    throw new HealthSyncError(`Invalid ${field}`);
  }
  return raw;
}

function optionalInt(raw: unknown, field: string): number | null {
  const n = optionalNumber(raw, field);
  if (n == null) return null;
  if (!Number.isInteger(n)) throw new HealthSyncError(`Invalid ${field}`);
  return n;
}

function parseSession(raw: unknown): HealthSessionInput {
  if (!raw || typeof raw !== "object") {
    throw new HealthSyncError("Invalid session");
  }
  const s = raw as Record<string, unknown>;
  if (typeof s.recordId !== "string" || !s.recordId.trim()) {
    throw new HealthSyncError("Invalid session.recordId");
  }
  if (typeof s.start !== "string" || !s.start.trim()) {
    throw new HealthSyncError("Invalid session.start");
  }
  if (typeof s.end !== "string" || !s.end.trim()) {
    throw new HealthSyncError("Invalid session.end");
  }
  if (typeof s.minutes !== "number" || !Number.isFinite(s.minutes)) {
    throw new HealthSyncError("Invalid session.minutes");
  }
  if (typeof s.exerciseType !== "number" || !Number.isInteger(s.exerciseType)) {
    throw new HealthSyncError("Invalid session.exerciseType");
  }
  return {
    recordId: s.recordId.trim(),
    start: s.start,
    end: s.end,
    minutes: s.minutes,
    exerciseType: s.exerciseType,
  };
}

function parseDay(raw: unknown): HealthDayInput {
  if (!raw || typeof raw !== "object") {
    throw new HealthSyncError("Invalid day");
  }
  const d = raw as Record<string, unknown>;
  if (typeof d.date !== "string" || !DATE_RE.test(d.date)) {
    throw new HealthSyncError("Invalid date");
  }
  if (d.source !== HEALTH_SOURCE_MI_FITNESS) {
    throw new HealthSyncError("Invalid source");
  }
  if (!Array.isArray(d.sessions)) {
    throw new HealthSyncError("Invalid sessions");
  }
  if (!Array.isArray(d.recordIds)) {
    throw new HealthSyncError("Invalid recordIds");
  }
  const recordIds = d.recordIds.map((id, i) => {
    if (typeof id !== "string" || !id.trim()) {
      throw new HealthSyncError(`Invalid recordIds[${i}]`);
    }
    return id.trim();
  });
  return {
    date: d.date,
    source: HEALTH_SOURCE_MI_FITNESS,
    steps: optionalInt(d.steps, "steps"),
    activeKcal: optionalNumber(d.activeKcal, "activeKcal"),
    hrMinBpm: optionalInt(d.hrMinBpm, "hrMinBpm"),
    hrMaxBpm: optionalInt(d.hrMaxBpm, "hrMaxBpm"),
    sleepMinutes: optionalInt(d.sleepMinutes, "sleepMinutes"),
    sleepLightMinutes: optionalInt(d.sleepLightMinutes, "sleepLightMinutes"),
    sleepDeepMinutes: optionalInt(d.sleepDeepMinutes, "sleepDeepMinutes"),
    sleepAwakeMinutes: optionalInt(d.sleepAwakeMinutes, "sleepAwakeMinutes"),
    sleepNapMinutes: optionalInt(d.sleepNapMinutes, "sleepNapMinutes"),
    sessions: d.sessions.map(parseSession),
    recordIds,
  };
}

export function parseHealthSyncPayload(raw: unknown): HealthSyncPayload {
  if (!raw || typeof raw !== "object") {
    throw new HealthSyncError("Invalid payload");
  }
  if (hasForbiddenKey(raw)) {
    throw new HealthSyncError("Raw samples are not allowed");
  }
  const body = raw as Record<string, unknown>;
  if (
    typeof body.timezone !== "string" ||
    body.timezone.trim() !== HEALTH_SYNC_TIMEZONE
  ) {
    throw new HealthSyncError("Invalid timezone");
  }
  if (!Array.isArray(body.days) || body.days.length === 0) {
    throw new HealthSyncError("Invalid days");
  }
  if (body.days.length > HEALTH_SYNC_MAX_DAYS) {
    throw new HealthSyncError("Too many days");
  }
  return {
    timezone: body.timezone.trim(),
    days: body.days.map(parseDay),
  };
}
