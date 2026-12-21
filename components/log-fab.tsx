"use client";

import { useState } from "react";
import { Plus } from "@phosphor-icons/react/ssr";
import { iconSize } from "@/components/ui/icon";
import { LogBottomSheet } from "./log-bottom-sheet";
import type { Entry } from "@/db/schema";
import type { PendingEntry } from "@/types/offline";

interface LogFABProps {
  onNewEntry?: (entry: Entry) => void;
  onWeightSaved?: (weight: number) => void;
  enqueue?: (entry: Omit<PendingEntry, "retries" | "status">) => Promise<void>;
  initialDate?: string;
  currentWeight?: number | null;
}

export function LogFAB({ onNewEntry, onWeightSaved, enqueue, initialDate, currentWeight }: LogFABProps) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Registrar entrada"
        className="absolute bottom-4 right-4 z-40 flex size-14 min-h-14 min-w-14 items-center justify-center rounded-full bg-primary text-primary-foreground glow-crimson transition-transform focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background active:scale-95"
      >
        <Plus size={iconSize.fab} weight="bold" aria-hidden />
      </button>
      <LogBottomSheet
        open={open}
        onClose={() => setOpen(false)}
        onNewEntry={onNewEntry}
        onWeightSaved={onWeightSaved}
        enqueue={enqueue}
        initialDate={initialDate}
        currentWeight={currentWeight}
      />
    </>
  );
}
