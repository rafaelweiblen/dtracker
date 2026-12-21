import { notFound } from "next/navigation";
import { FuturePrototypeApp } from "@/components/prototype-future/future-app";

export default async function FuturePrototypePage({
  searchParams,
}: {
  searchParams: Promise<{ health?: string; date?: string; period?: string }>;
}) {
  if (process.env.NODE_ENV === "production") notFound();
  const p = await searchParams;
  const health =
    p.health === "week" ? "week" : p.health === "day" ? "day" : null;
  const period = p.period === "14d" ? "14d" : "7d";
  return (
    <FuturePrototypeApp
      initialHealth={health}
      initialDate={p.date}
      initialPeriod={period}
    />
  );
}
