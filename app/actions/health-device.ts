"use server";

import { auth } from "@/auth";
import {
  hasActiveHealthDeviceToken,
  issueHealthDeviceTokenForUser,
  revokeHealthDeviceTokensForUser,
} from "@/db/queries/health-device-tokens";
import { revalidatePath } from "next/cache";

async function requireUserId(): Promise<string> {
  const session = await auth();
  if (!session?.user?.id) throw new Error("Não autenticado");
  return session.user.id;
}

export async function issueHealthDeviceToken(): Promise<{ token: string }> {
  const userId = await requireUserId();
  const token = await issueHealthDeviceTokenForUser(userId);
  revalidatePath("/settings");
  return { token };
}

export async function revokeHealthDeviceToken(): Promise<void> {
  const userId = await requireUserId();
  await revokeHealthDeviceTokensForUser(userId);
  revalidatePath("/settings");
}

export async function getHealthDevicePairingState(): Promise<{
  paired: boolean;
}> {
  const userId = await requireUserId();
  return { paired: await hasActiveHealthDeviceToken(userId) };
}
