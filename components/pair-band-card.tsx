"use client";

import { useState, useTransition } from "react";
import {
  issueHealthDeviceToken,
  revokeHealthDeviceToken,
} from "@/app/actions/health-device";

export function PairBandCard({ paired }: { paired: boolean }) {
  const [plaintext, setPlaintext] = useState<string | null>(null);
  const [isPaired, setIsPaired] = useState(paired);
  const [error, setError] = useState("");
  const [isPending, startTransition] = useTransition();

  function issue() {
    setError("");
    startTransition(async () => {
      try {
        const { token } = await issueHealthDeviceToken();
        setPlaintext(token);
        setIsPaired(true);
      } catch {
        setError("Não foi possível gerar o código.");
      }
    });
  }

  function revoke() {
    setError("");
    startTransition(async () => {
      try {
        await revokeHealthDeviceToken();
        setPlaintext(null);
        setIsPaired(false);
      } catch {
        setError("Não foi possível desligar.");
      }
    });
  }

  return (
    <section className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-4">
      <div>
        <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
          Pulseira
        </p>
        <h2 className="mt-1 text-base font-semibold">Ligar Mi Band</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Gera um código, cola-o no HC Dump e sincroniza sem o Mac. O código só
          aparece uma vez.
        </p>
      </div>
      {plaintext ? (
        <p className="break-all rounded-lg bg-secondary px-3 py-2 font-mono text-xs text-foreground">
          {plaintext}
        </p>
      ) : (
        <p className="text-sm text-muted-foreground">
          {isPaired
            ? "Pulseira ligada. Para ver um código novo, gera outro (o anterior deixa de valer)."
            : "Ainda não há código activo."}
        </p>
      )}
      <div className="flex flex-col gap-2">
        <button
          type="button"
          onClick={issue}
          disabled={isPending}
          className="h-12 rounded-xl bg-primary text-sm font-semibold text-primary-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50"
        >
          {isPending ? "A gerar…" : isPaired ? "Gerar novo código" : "Ligar pulseira"}
        </button>
        {isPaired ? (
          <button
            type="button"
            onClick={revoke}
            disabled={isPending}
            className="h-12 rounded-xl border border-border text-sm font-semibold text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50"
          >
            Desligar pulseira
          </button>
        ) : null}
      </div>
      <div aria-live="polite" className="min-h-[1.25rem] text-xs text-destructive">
        {error || null}
      </div>
    </section>
  );
}
