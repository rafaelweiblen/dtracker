import { auth } from "@/auth";
import { getStreakHistory } from "@/db/queries/entries";
import type { StreakRun } from "@/db/queries/entries";
import { redirect } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Barbell, Trophy } from "@phosphor-icons/react/ssr";
import { iconSize } from "@/components/ui/icon";

function formatDateRange(startDate: string, endDate: string): string {
  const fmt = (iso: string) =>
    new Intl.DateTimeFormat("pt-BR", { day: "numeric", month: "short" }).format(
      new Date(`${iso}T12:00:00`)
    );
  return startDate === endDate ? fmt(startDate) : `${fmt(startDate)} – ${fmt(endDate)}`;
}

const medals = ["🥇", "🥈", "🥉"];

function RankingItem({ run, position }: { run: StreakRun; position: number }) {
  return (
    <div className="flex items-center gap-4 rounded-2xl border border-border bg-card p-4">
      <span className="text-2xl">{medals[position]}</span>
      <div className="flex flex-1 flex-col gap-0.5">
        <span className="text-xs text-muted-foreground">
          {formatDateRange(run.startDate, run.endDate)}
        </span>
      </div>
      <div className="flex items-center gap-1.5">
        <span
          className={`text-2xl font-bold leading-none ${position === 0 ? "text-primary" : "text-muted-foreground"}`}
        >
          {run.length}
        </span>
        <Barbell
          size={iconSize.md}
          weight={position === 0 ? "fill" : "regular"}
          className={position === 0 ? "text-primary" : "text-muted-foreground"}
          aria-hidden
        />
      </div>
    </div>
  );
}

export default async function StreaksPage({
  searchParams,
}: {
  searchParams: Promise<{ date?: string }>;
}) {
  const session = await auth();
  if (!session?.user?.id) redirect("/");

  const params = await searchParams;
  const dateParam = params.date;
  const today =
    dateParam && /^\d{4}-\d{2}-\d{2}$/.test(dateParam)
      ? dateParam
      : new Date().toISOString().slice(0, 10);

  const history = await getStreakHistory(session.user.id, today);

  return (
    <div className="flex flex-col gap-4 px-4 py-6 pb-20">
      <div className="flex items-center gap-3">
        <Link
          href="/home"
          aria-label="Voltar ao início"
          className="rounded-lg p-1 text-muted-foreground outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/40"
        >
          <ArrowLeft size={iconSize.md} weight="bold" aria-hidden />
        </Link>
        <h1 className="text-display-home">Sequências</h1>
      </div>

      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <Trophy size={iconSize.sm} weight="fill" className="text-primary" aria-hidden />
        <span>Top 3 maiores sequências de exercício</span>
      </div>

      {history.length === 0 ? (
        <div className="flex flex-col items-center gap-2 py-16 text-center">
          <Barbell size={32} weight="regular" className="text-muted-foreground" />
          <p className="text-sm text-muted-foreground">Nenhuma sequência registrada ainda</p>
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          {history.map((run, i) => (
            <RankingItem key={run.startDate} run={run} position={i} />
          ))}
        </div>
      )}
    </div>
  );
}
