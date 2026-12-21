import { auth } from "@/auth";
import { findUserIdByHealthDeviceToken } from "@/db/queries/health-device-tokens";
import { upsertHealthDays } from "@/db/queries/health-days";
import { parseBearerAuthorization } from "@/lib/health-device-token";
import {
  HealthSyncError,
  parseHealthSyncPayload,
} from "@/lib/health-sync";
import { NextResponse } from "next/server";

async function resolveSyncUserId(req: Request): Promise<string | null> {
  const bearer = parseBearerAuthorization(req.headers.get("authorization"));
  if (bearer) {
    return findUserIdByHealthDeviceToken(bearer);
  }
  const session = await auth();
  return session?.user?.id ?? null;
}

export async function POST(req: Request) {
  const userId = await resolveSyncUserId(req);
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let raw: unknown;
  try {
    raw = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  try {
    const payload = parseHealthSyncPayload(raw);
    const rows = await upsertHealthDays(userId, payload.days);
    return NextResponse.json({
      ok: true,
      timezone: payload.timezone,
      upserted: rows.length,
      days: rows,
    });
  } catch (err) {
    if (err instanceof HealthSyncError) {
      return NextResponse.json(
        { error: err.message },
        { status: err.status }
      );
    }
    throw err;
  }
}
