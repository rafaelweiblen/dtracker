"use client";

import { Drop } from "@phosphor-icons/react/ssr";
import { iconSize } from "@/components/ui/icon";
import type { Entry } from "@/db/schema";
import { WaterCard } from "./water-card";

interface WaterSectionProps {
  entries: Entry[];
  onDelete?: (id: string) => void;
}

export function WaterSection({ entries, onDelete }: WaterSectionProps) {
  if (entries.length === 0) return null;

  const sorted = [...entries].sort(
    (a, b) =>
      new Date(b.createdAt ?? 0).getTime() - new Date(a.createdAt ?? 0).getTime()
  );

  return (
    <section className="flex flex-col gap-2.5" aria-labelledby="section-water">
      <h2
        id="section-water"
        className="flex items-center gap-2 text-[22px] font-semibold tracking-tight text-foreground"
      >
        <Drop size={iconSize.md} weight="regular" className="text-sky-400" aria-hidden />
        Água
        <span className="font-normal text-muted-foreground/80">({entries.length})</span>
      </h2>
      <div className="flex flex-col gap-2">
        {sorted.map((entry) => (
          <WaterCard key={entry.id} entry={entry} onDelete={onDelete} />
        ))}
      </div>
    </section>
  );
}
