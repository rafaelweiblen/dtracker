import { auth } from "@/auth";
import { getHealthDay } from "@/db/queries/health-days";
import { HealthPulseCard } from "@/components/health-pulse-card";
import { HealthSessionsList } from "@/components/health-sessions-list";
import { HealthSleepPanel } from "@/components/health-sleep-panel";
import { WeekStrip } from "@/components/week-strip";
import { healthDayToView } from "@/lib/health-pulse-format";
import { healthDayHref, healthTrendHref } from "@/lib/health-trend";
import { CaretLeft } from "@phosphor-icons/react/ssr";
import { iconSize } from "@/components/ui/icon";
import { notFound, redirect } from "next/navigation";
import Link from "next/link";

function isValidDate(date: string): boolean {
  return /^\d{4}-\d{2}-\d{2}$/.test(date) && !isNaN(Date.parse(date));
}

function formatDate(iso: string) {
  const raw = new Intl.DateTimeFormat("pt-BR", {
    weekday: "long",
    day: "numeric",
    month: "long",
  }).format(new Date(`${iso}T12:00:00`));
  return raw.charAt(0).toUpperCase() + raw.slice(1);
}

export default async function HealthDayPage({
  params,
}: {
  params: Promise<{ date: string }>;
}) {
  const { date } = await params;
  if (!isValidDate(date)) notFound();

  const today = new Date().toISOString().slice(0, 10);
  if (date > today) redirect("/home");

  const session = await auth();
  if (!session?.user?.id) redirect("/");

  const healthDay = await getHealthDay(session.user.id, date);
  const view = healthDayToView(healthDay);
  const backHref = date === today ? "/home" : `/day/${date}`;

  return (
    <div className="flex flex-col px-4 pb-6 pt-3">
      <div className="flex items-center gap-2">
        <Link
          href={backHref}
          aria-label="Voltar"
          className="grid size-10 place-items-center rounded-lg bg-secondary text-foreground outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring/40"
        >
          <CaretLeft size={iconSize.md} weight="bold" aria-hidden />
        </Link>
        <header className="min-w-0 space-y-1">
          <p className="kicker">Pulseira</p>
          <h1 className="text-[22px] font-bold tracking-tight text-foreground">
            {formatDate(date)}
          </h1>
        </header>
      </div>

      <WeekStrip
        today={today}
        selected={date}
        endDate={date}
        hrefForDate={(d) => healthDayHref(d)}
      />

      <div className="mt-4">
        <HealthPulseCard view={view} date={date} />
      </div>
      {!healthDay ? (
        <p className="mt-3 text-xs text-muted-foreground">
          Abre o Mi Fitness um minuto e volta a sincronizar.
        </p>
      ) : null}

      <HealthSleepPanel view={view} />
      <HealthSessionsList view={view} />

      <Link
        href={healthTrendHref(date, "7d")}
        className="mt-6 inline-flex h-12 w-full items-center justify-center rounded-xl border border-border text-sm font-semibold text-foreground"
      >
        Ver 7 dias
      </Link>
    </div>
  );
}
