import { createHash, randomBytes, timingSafeEqual } from "crypto";

const PREFIX = "dt_";

export function generateHealthDeviceToken(): string {
  return PREFIX + randomBytes(32).toString("base64url");
}

export function hashHealthDeviceToken(token: string): string {
  return createHash("sha256").update(token, "utf8").digest("hex");
}

export function hashesMatch(left: string, right: string): boolean {
  const a = Buffer.from(left, "utf8");
  const b = Buffer.from(right, "utf8");
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}

/** Extract bearer from `Authorization` header. Null if missing/malformed. */
export function parseBearerAuthorization(
  authorization: string | null | undefined
): string | null {
  if (!authorization) return null;
  const match = /^Bearer\s+(\S+)$/i.exec(authorization.trim());
  const token = match?.[1]?.trim();
  if (!token) return null;
  return token;
}
