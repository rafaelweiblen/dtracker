"use client";

import { signOut } from "next-auth/react";
import { Button } from "@/components/ui/button";
import { SignOut } from "@phosphor-icons/react/ssr";
import { iconSize } from "@/components/ui/icon";

export function SignOutButton() {
  return (
    <Button
      variant="destructive"
      onClick={() => signOut({ callbackUrl: "/" })}
      className="gap-2"
    >
      <SignOut size={iconSize.sm} weight="regular" aria-hidden />
      Sair
    </Button>
  );
}
