import { auth } from "@/auth";
import { getHealthDaysBetween } from "@/db/queries/health-days";
import { HealthTrendCharts } from "@/components/health-trend-charts";
import { parseHealthSessionsJson } from "@/lib/health-pulse-format";
import {
  buildHealthTrend,
  clampTrendEnd,
  dateRangeEnding,
  healthDayHref,
  periodSpan,
  type HealthPeriod,
} from "@/lib/health-trend";
import { CaretLeft } from "@phosphor-icons/react/ssr";
import { iconSize } from "@/components/ui/icon";
import { redirect } from "next/navigation";
import Link from "next/link";

export default async function HealthTrendPage({
  searchParams,
}: {
  searchParams: Promise<{ date?: string; period?: string }>;
}) {
  const session = await auth();
  if (!session?.user?.id) redirect("/");

  const params = await searchParams;
  const today = new Date().toISOString().slice(0, 10);
  const rawDate =
    params.date && /^\d{4}-\d{2}-\d{2}$/.test(params.date)
      ? params.date
      : today;
  const end = clampTrendEnd(rawDate, today);
  const period: HealthPeriod = params.period === "14d" ? "14d" : "7d";
  const span = periodSpan(period);
  const dates = dateRangeEnding(end, span);
  const rows = await getHealthDaysBetween(
    session.user.id,
    dates[0] ?? end,
    end
  );
  const view = buildHealthTrend(
    end,
    period,
    rows.map((row) => ({
      date: row.date,
      steps: row.steps,
      sleepMinutes: row.sleepMinutes,
      sleepLightMinutes: row.sleepLightMinutes,
      sleepDeepMinutes: row.sleepDeepMinutes,
      sessions: parseHealthSessionsJson(row.sessionsJson),
    }))
  );

  return (
    <div className="flex flex-col px-4 pb-6 pt-3">
      <div className="flex items-center gap-2">
        <Link
          href={healthDayHref(end)}
          aria-label="Voltar"
          className="grid size-10 place-items-center rounded-lg bg-secondary text-foreground outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring/40"
        >
          <CaretLeft size={iconSize.md} weight="bold" aria-hidden />
        </Link>
        <header className="min-w-0 space-y-1">
          <p className="kicker">Pulseira</p>
          <h1 className="text-[22px] font-bold tracking-tight">Tendência</h1>
        </header>
      </div>

      <div className="mt-4">
        <HealthTrendCharts view={view} period={period} endDate={end} />
      </div>
    </div>
  );
}
