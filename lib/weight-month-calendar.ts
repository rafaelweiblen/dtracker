export const WEEKDAYS = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"] as const;

export type MonthWeights = Record<string, number>;
export type ByMonth = Record<string, MonthWeights>;

export function prevMonth(ym: string): string {
  const [y, m] = ym.split("-").map(Number);
  return m === 1
    ? `${y - 1}-12`
    : `${y}-${String(m - 1).padStart(2, "0")}`;
}

export function nextMonth(ym: string): string {
  const [y, m] = ym.split("-").map(Number);
  return m === 12
    ? `${y + 1}-01`
    : `${y}-${String(m + 1).padStart(2, "0")}`;
}

export function formatKg(kg: number): string {
  return kg.toLocaleString("pt-BR", { maximumFractionDigits: 1 });
}

export function formatMonthTitle(ym: string): string {
  const [year, month] = ym.split("-").map(Number);
  return new Intl.DateTimeFormat("pt-BR", { month: "long", year: "numeric" }).format(
    new Date(year, month - 1, 1)
  );
}

export function monthCells(month: string): { key: string; date: string | null }[] {
  const [year, mon] = month.split("-").map(Number);
  const total = new Date(year, mon, 0).getDate();
  const startOffset = new Date(`${month}-01T12:00:00`).getDay();
  const blanks = Array.from({ length: startOffset }, (_, i) => ({
    key: `blank-${i}`,
    date: null as string | null,
  }));
  const days = Array.from({ length: total }, (_, i) => {
    const d = i + 1;
    const date = `${month}-${String(d).padStart(2, "0")}`;
    return { key: date, date };
  });
  return [...blanks, ...days];
}

export function isNextMonthDisabled(month: string, today: string): boolean {
  return month === today.slice(0, 7);
}

export function shouldFetchMonth(
  byMonth: ByMonth,
  target: string,
  currentMonth: string
): boolean {
  if (target > currentMonth) return false;
  return byMonth[target] == null;
}

export function visibleWeights(byMonth: ByMonth, month: string): MonthWeights {
  return byMonth[month] ?? {};
}

export function cellPresentation(
  date: string,
  today: string,
  kg: number | undefined
): {
  day: number;
  isToday: boolean;
  isFuture: boolean;
  weightLabel: string;
} {
  const isFuture = date > today;
  return {
    day: Number(date.slice(8)),
    isToday: date === today,
    isFuture,
    weightLabel: !isFuture && kg != null ? formatKg(kg) : "·",
  };
}
