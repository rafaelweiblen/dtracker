import { auth } from "@/auth";
import { getEntriesForDate, getExerciseRecordDates } from "@/db/queries/entries";
import { getWeightWithPrevious } from "@/db/queries/weights";
import { getHealthDay } from "@/db/queries/health-days";
import { HomeClientWrapper } from "@/components/home-client-wrapper";
import { HealthPulseCard } from "@/components/health-pulse-card";
import { WeekStrip } from "@/components/week-strip";
import { healthDayToView } from "@/lib/health-pulse-format";
import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { CaretLeft } from "@phosphor-icons/react/ssr";
import { iconSize } from "@/components/ui/icon";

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

export default async function DayDetailPage({
  params,
}: {
  params: Promise<{ date: string }>;
}) {
  const { date } = await params;

  if (!isValidDate(date)) notFound();

  const today = new Date().toISOString().slice(0, 10);
  if (date > today) redirect("/home");
  if (date === today) redirect("/home");

  const session = await auth();
  if (!session?.user?.id) redirect("/");

  const [entries, weightData, exerciseDates, healthDay] = await Promise.all([
    getEntriesForDate(session.user.id, date),
    getWeightWithPrevious(session.user.id, date),
    getExerciseRecordDates(session.user.id),
    getHealthDay(session.user.id, date),
  ]);

  return (
    <div className="flex flex-col px-4 pb-6 pt-3">
      <div className="flex items-center gap-2">
        <Link
          href="/calendar"
          aria-label="Voltar ao calendário"
          className="rounded-lg p-1 text-muted-foreground outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/40"
        >
          <CaretLeft size={iconSize.md} weight="bold" aria-hidden />
        </Link>
        <header className="min-w-0 space-y-1">
          <p className="kicker">Dia</p>
          <h1 className="text-display-home text-foreground">{formatDate(date)}</h1>
        </header>
      </div>
      <WeekStrip today={today} selected={date} markedDates={exerciseDates} />
      <div className="mt-4 flex flex-col gap-5">
        <HomeClientWrapper
          initialTodayWeight={weightData.today}
          previousWeight={weightData.previous}
          initialEntries={entries}
          date={date}
          belowMetrics={
            <HealthPulseCard
              view={healthDayToView(healthDay)}
              date={date}
            />
          }
        />
      </div>
    </div>
  );
}
