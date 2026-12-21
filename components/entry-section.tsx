"use client";

import { Barbell } from "@phosphor-icons/react/ssr";
import { iconSize } from "@/components/ui/icon";
import type { Entry } from "@/db/schema";
import { EntryCard } from "./entry-card";

interface EntrySectionProps {
  entries: Entry[];
  onEdit: (entry: Entry) => void;
  onDelete: (id: string) => void;
}

export function EntrySection({ entries, onEdit, onDelete }: EntrySectionProps) {
  const sorted = [...entries].sort(
    (a, b) =>
      new Date(b.createdAt ?? 0).getTime() - new Date(a.createdAt ?? 0).getTime()
  );

  return (
    <section className="flex flex-col gap-2.5" aria-labelledby="section-exercise">
      <h2
        id="section-exercise"
        className="flex items-center gap-2 text-[22px] font-semibold tracking-tight text-foreground"
      >
        <Barbell size={iconSize.md} weight="regular" className="text-primary" aria-hidden />
        Exercícios
      </h2>
      {entries.length === 0 ? (
        <p className="rounded-xl border border-dashed border-border/70 bg-muted/40 px-4 py-5 text-center text-sm leading-relaxed text-muted-foreground">
          Nenhum exercício registado neste dia.
        </p>
      ) : (
        <div className="flex flex-col gap-2">
          {sorted.map((entry) => (
            <EntryCard key={entry.id} entry={entry} onEdit={onEdit} onDelete={onDelete} />
          ))}
        </div>
      )}
    </section>
  );
}
