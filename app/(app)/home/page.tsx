import { auth } from "@/auth";
import { getEntriesForDate, getExerciseRecordDates, getStreaks } from "@/db/queries/entries";
import { getWeightWithPrevious } from "@/db/queries/weights";
import { getHealthDay } from "@/db/queries/health-days";
import { DateSync } from "@/components/date-sync";
import { HomeClientWrapper } from "@/components/home-client-wrapper";
import { HealthPulseCard } from "@/components/health-pulse-card";
import { WeekStrip } from "@/components/week-strip";
import { healthDayToView } from "@/lib/health-pulse-format";
import { redirect } from "next/navigation";

function formatDate(iso: string) {
  const raw = new Intl.DateTimeFormat("pt-BR", {
    weekday: "long",
    day: "numeric",
    month: "long",
  }).format(new Date(`${iso}T12:00:00`));
  return raw.charAt(0).toUpperCase() + raw.slice(1);
}

export default async function HomePage({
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

  const [entries, streaks, weightData, exerciseDates, healthDay] =
    await Promise.all([
      getEntriesForDate(session.user.id, today),
      getStreaks(session.user.id, today),
      getWeightWithPrevious(session.user.id, today),
      getExerciseRecordDates(session.user.id),
      getHealthDay(session.user.id, today),
    ]);

  return (
    <div className="flex flex-col px-4 pb-6 pt-3">
      <DateSync serverDate={today} />
      <header className="home-section-reveal space-y-1">
        <p className="kicker">Hoje</p>
        <h1 className="text-display-home text-foreground">{formatDate(today)}</h1>
      </header>

      <div className="home-section-reveal home-section-reveal-delay-1">
        <WeekStrip
          today={today}
          selected={today}
          markedDates={exerciseDates}
        />
      </div>

      <div className="home-section-reveal home-section-reveal-delay-2 mt-4 flex flex-col gap-5">
        <HomeClientWrapper
          initialTodayWeight={weightData.today}
          previousWeight={weightData.previous}
          initialEntries={entries}
          date={today}
          exerciseStreak={streaks.exerciseStreak}
          belowMetrics={
            <HealthPulseCard
              view={healthDayToView(healthDay)}
              date={today}
            />
          }
        />
      </div>
    </div>
  );
}
