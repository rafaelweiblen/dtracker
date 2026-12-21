import { describe, expect, it } from "vitest";
import {
  averagePresent,
  barPercent,
  buildHealthTrend,
  clampTrendEnd,
  dateRangeEnding,
  healthDayHref,
  healthTrendHref,
  formatBarSleep,
  formatBarSteps,
  formatBarTrain,
  periodSpan,
  sessionMinutes,
  sleepStackSegments,
  weekdayLetter,
} from "./health-trend";

function hm(hours: number, minutes: number) {
  return hours * 60 + minutes;
}

/** Dump Mi Fitness 10–20 Dez 2026 (DADOS.md + row local 20 Dez). */
const DUMP: Parameters<typeof buildHealthTrend>[2] = [
  {
    date: "2026-12-10",
    steps: 5186,
    sleepMinutes: null,
    sleepLightMinutes: null,
    sleepDeepMinutes: null,
    sessions: [{ minutes: 24.5 }, { minutes: 53 }],
  },
  {
    date: "2026-12-11",
    steps: 2371,
    sleepMinutes: hm(9, 11),
    sleepLightMinutes: hm(7, 9),
    sleepDeepMinutes: hm(2, 1),
    sessions: [{ minutes: 33.9 }, { minutes: 40.6 }],
  },
  {
    date: "2026-12-12",
    steps: 11851,
    sleepMinutes: hm(10, 4),
    sleepLightMinutes: hm(7, 52),
    sleepDeepMinutes: hm(2, 11),
    sessions: [],
  },
  {
    date: "2026-12-13",
    steps: 6407,
    sleepMinutes: hm(8, 29),
    sleepLightMinutes: hm(6, 34),
    sleepDeepMinutes: hm(1, 51),
    sessions: [],
  },
  {
    date: "2026-12-14",
    steps: 2951,
    sleepMinutes: hm(8, 37),
    sleepLightMinutes: hm(6, 42),
    sleepDeepMinutes: hm(1, 51),
    sessions: [],
  },
  {
    date: "2026-12-20",
    steps: 4977,
    sleepMinutes: null,
    sleepLightMinutes: null,
    sleepDeepMinutes: null,
    sessions: [{ minutes: 74.4 }],
  },
];

describe("health trend (HPUI-05–08)", () => {
  it("anchors a 7-day window on the end date, not today", () => {
    const dates = dateRangeEnding("2026-12-12", 7);
    expect(dates[0]).toBe("2026-12-06");
    expect(dates.at(-1)).toBe("2026-12-12");
    expect(dates).not.toContain("2026-12-14");
    expect(clampTrendEnd("2026-12-22", "2026-12-20")).toBe("2026-12-20");
    expect(clampTrendEnd("2026-12-12", "2026-12-20")).toBe("2026-12-12");
    expect(periodSpan("7d")).toBe(7);
    expect(periodSpan("14d")).toBe(14);
    expect(healthDayHref("2026-12-12")).toBe("/health/2026-12-12");
    expect(healthTrendHref("2026-12-12", "14d")).toBe(
      "/health/trend?date=2026-12-12&period=14d"
    );
  });

  it("includes 11851 steps on the week ending 12 Dez and excludes 14–20", () => {
    const view = buildHealthTrend("2026-12-12", "7d", DUMP);
    expect(view.dates.at(-1)).toBe("2026-12-12");
    expect(view.days.find((d) => d.date === "2026-12-12")?.steps).toBe(11851);
    expect(view.days.find((d) => d.date === "2026-12-12")?.stepsLabel).toBe(
      (11851).toLocaleString("pt-BR")
    );
    expect(view.days.some((d) => d.date === "2026-12-14")).toBe(false);
  });

  it("averages steps and sleep only over present days", () => {
    expect(averagePresent([null, 10, 20])).toBe(15);
    expect(averagePresent([null, null])).toBeNull();
    const week = buildHealthTrend("2026-12-12", "7d", DUMP);
    expect(week.avgSteps).toBe(Math.round((5186 + 2371 + 11851) / 3));
    expect(week.avgSleep).toBe(Math.round((hm(9, 11) + hm(10, 4)) / 2));
  });

  it("sums pulseira session minutes and ignores empty days", () => {
    expect(sessionMinutes([{ minutes: 24.5 }, { minutes: 53 }])).toBe(77.5);
    const week = buildHealthTrend("2026-12-12", "7d", DUMP);
    expect(Math.round(week.totalTrain)).toBe(Math.round(24.5 + 53 + 33.9 + 40.6));
    const train10 = week.days.find((d) => d.date === "2026-12-10");
    expect(train10?.trainLabel).toBe("78 min");
    const train12 = week.days.find((d) => d.date === "2026-12-12");
    expect(train12?.trainLabel).toBe("—");
  });

  it("does not stack sleep on null nights and stacks light/deep otherwise", () => {
    expect(sleepStackSegments(null, 10, 5)).toBeNull();
    expect(sleepStackSegments(100, 70, 30)).toEqual({ deep: 30, light: 70 });
    expect(sleepStackSegments(60, null, null)).toEqual({ deep: 1, light: 1 });
    const week = buildHealthTrend("2026-12-12", "7d", DUMP);
    expect(week.days.find((d) => d.date === "2026-12-10")?.sleepStack).toBeNull();
    expect(week.days.find((d) => d.date === "2026-12-10")?.sleepLabel).toBe("—");
    const night12 = week.days.find((d) => d.date === "2026-12-12");
    expect(night12?.sleepLabel).toBe("10h04");
    expect(night12?.sleepStack?.deep).toBe(hm(2, 11));
    expect(night12?.sleepStack?.light).toBe(hm(7, 52));
  });

  it("uses compact labels on 14d", () => {
    expect(formatBarSteps(11851, false)).toBe((11851).toLocaleString("pt-BR"));
    expect(formatBarSteps(11851, true)).toBe("11,9k");
    expect(formatBarSteps(500, true)).toBe("500");
    expect(formatBarSteps(null, true)).toBe("—");
    expect(formatBarSleep(null)).toBe("—");
    expect(formatBarSleep(40)).toBe("0h40");
    expect(formatBarTrain(0, false)).toBe("—");
    expect(formatBarTrain(74.4, true)).toBe("74");
    expect(formatBarTrain(74.4, false)).toBe("74 min");
    const view = buildHealthTrend("2026-12-20", "14d", DUMP);
    expect(view.compact).toBe(true);
    expect(view.days.find((d) => d.date === "2026-12-12")?.stepsLabel).toBe(
      "11,9k"
    );
    expect(view.days.find((d) => d.date === "2026-12-20")?.trainLabel).toBe("74");
    expect(Math.round(view.totalTrain)).toBe(
      Math.round(24.5 + 53 + 33.9 + 40.6 + 74.4)
    );
  });

  it("scales bar percents and weekday letters", () => {
    expect(barPercent(null, 100)).toBe(0);
    expect(barPercent(0, 100)).toBe(0);
    expect(barPercent(50, 100)).toBe(50);
    expect(barPercent(1, 100)).toBe(8);
    expect(weekdayLetter("2026-12-12")).toBe("S");
    expect(weekdayLetter("not-a-date")).toBe("");
    const week = buildHealthTrend("2026-12-12", "7d", DUMP);
    const peak = week.days.find((d) => d.date === "2026-12-12");
    expect(peak?.stepsPct).toBe(100);
    expect(peak?.weekday).toBe("S");
  });
});
