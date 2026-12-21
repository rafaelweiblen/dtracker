import { randomUUID } from "crypto";
import { and, eq, isNull } from "drizzle-orm";
import { db } from "@/db";
import { healthDeviceTokens } from "@/db/schema";
import {
  generateHealthDeviceToken,
  hashHealthDeviceToken,
} from "@/lib/health-device-token";

export async function issueHealthDeviceTokenForUser(
  userId: string
): Promise<string> {
  const now = new Date();
  await db
    .update(healthDeviceTokens)
    .set({ revokedAt: now })
    .where(
      and(
        eq(healthDeviceTokens.userId, userId),
        isNull(healthDeviceTokens.revokedAt)
      )
    );

  const plaintext = generateHealthDeviceToken();
  await db.insert(healthDeviceTokens).values({
    id: randomUUID(),
    userId,
    tokenHash: hashHealthDeviceToken(plaintext),
    createdAt: now,
    revokedAt: null,
  });
  return plaintext;
}

export async function revokeHealthDeviceTokensForUser(
  userId: string
): Promise<void> {
  await db
    .update(healthDeviceTokens)
    .set({ revokedAt: new Date() })
    .where(
      and(
        eq(healthDeviceTokens.userId, userId),
        isNull(healthDeviceTokens.revokedAt)
      )
    );
}

export async function hasActiveHealthDeviceToken(
  userId: string
): Promise<boolean> {
  const [row] = await db
    .select({ id: healthDeviceTokens.id })
    .from(healthDeviceTokens)
    .where(
      and(
        eq(healthDeviceTokens.userId, userId),
        isNull(healthDeviceTokens.revokedAt)
      )
    )
    .limit(1);
  return !!row;
}

export async function findUserIdByHealthDeviceToken(
  plaintext: string
): Promise<string | null> {
  const tokenHash = hashHealthDeviceToken(plaintext);
  const [row] = await db
    .select({ userId: healthDeviceTokens.userId })
    .from(healthDeviceTokens)
    .where(
      and(
        eq(healthDeviceTokens.tokenHash, tokenHash),
        isNull(healthDeviceTokens.revokedAt)
      )
    )
    .limit(1);
  return row?.userId ?? null;
}
