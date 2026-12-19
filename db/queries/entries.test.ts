import { describe, it, expect } from "vitest";
import { computeMonthSummary, computeStreaks, computeStreakHistory, mergeWeightDatesIntoSummary } from "./entries";

// helpers
const row = (date: string, type: "exercise" | "water") => ({ date, type });

describe("computeMonthSummary", () => {
  it("groups counts by date and type", () => {
    const result = computeMonthSummary([
      row("2025-04-01", "exercise"),
      row("2025-04-01", "exercise"),
      row("2025-04-02", "exercise"),
    ]);
    expect(result["2025-04-01"]).toEqual({
      exerciseCount: 2,
      waterCount: 0,
      hasWeight: false,
    });
    expect(result["2025-04-02"]).toEqual({
      exerciseCount: 1,
      waterCount: 0,
      hasWeight: false,
    });
  });

  it("returns empty object for no rows", () => {
    expect(computeMonthSummary([])).toEqual({});
  });

  it("counts water entries separately", () => {
    const result = computeMonthSummary([
      row("2025-04-01", "water"),
      row("2025-04-01", "water"),
      row("2025-04-01", "exercise"),
    ]);
    expect(result["2025-04-01"]).toEqual({
      exerciseCount: 1,
      waterCount: 2,
      hasWeight: false,
    });
  });

  it("mergeWeightDatesIntoSummary marca dias com peso", () => {
    const base = computeMonthSummary([row("2025-04-01", "exercise")]);
    const merged = mergeWeightDatesIntoSummary(base, ["2025-04-01", "2025-04-05"]);
    expect(merged["2025-04-01"]).toEqual({
      exerciseCount: 1,
      waterCount: 0,
      hasWeight: true,
    });
    expect(merged["2025-04-05"]).toEqual({
      exerciseCount: 0,
      waterCount: 0,
      hasWeight: true,
    });
  });
});

describe("computeStreaks", () => {
  it("streak is 0 when no exercise today or yesterday", () => {
    const today = "2025-04-20";
    const rows = [row("2025-04-18", "exercise")];
    expect(computeStreaks(rows, today).exerciseStreak).toBe(0);
  });

  it("streak is 1 when only today has exercise", () => {
    const today = "2025-04-20";
    const rows = [row("2025-04-20", "exercise")];
    expect(computeStreaks(rows, today).exerciseStreak).toBe(1);
  });

  it("streak starts from yesterday when today has no exercise", () => {
    const today = "2025-04-20";
    const rows = [
      row("2025-04-19", "exercise"),
      row("2025-04-18", "exercise"),
    ];
    expect(computeStreaks(rows, today).exerciseStreak).toBe(2);
  });

  it("counts consecutive days correctly", () => {
    const today = "2025-04-20";
    const rows = [
      row("2025-04-20", "exercise"),
      row("2025-04-19", "exercise"),
      row("2025-04-18", "exercise"),
      row("2025-04-16", "exercise"), // gap — breaks streak
    ];
    expect(computeStreaks(rows, today).exerciseStreak).toBe(3);
  });
});

describe("computeStreakHistory", () => {
  const today = "2025-04-20";

  it("returns empty array when no exercise entries", () => {
    expect(computeStreakHistory([], today)).toEqual([]);
  });

  it("returns single run when all days are consecutive", () => {
    const rows = [
      row("2025-04-18", "exercise"),
      row("2025-04-19", "exercise"),
      row("2025-04-20", "exercise"),
    ];
    const result = computeStreakHistory(rows, today);
    expect(result).toHaveLength(1);
    expect(result[0]).toEqual({ startDate: "2025-04-18", endDate: "2025-04-20", length: 3 });
  });

  it("splits into separate runs on gaps", () => {
    // streaks: 3, 2, 1 — should return top 3 sorted desc
    const rows = [
      row("2025-04-01", "exercise"),
      row("2025-04-02", "exercise"),
      row("2025-04-03", "exercise"), // run of 3
      row("2025-04-10", "exercise"),
      row("2025-04-11", "exercise"), // run of 2
      row("2025-04-15", "exercise"), // run of 1
    ];
    const result = computeStreakHistory(rows, today);
    expect(result[0].length).toBe(3);
    expect(result[1].length).toBe(2);
    expect(result[2].length).toBe(1);
  });

  it("returns top 3 when more than 3 runs exist", () => {
    // AC2: streaks 10, 6, 1, 4 → top 3 = 10, 6, 4
    const makeRun = (start: string, days: number) =>
      Array.from({ length: days }, (_, i) => {
        const d = new Date(`${start}T12:00:00Z`);
        d.setUTCDate(d.getUTCDate() + i);
        return row(d.toISOString().slice(0, 10), "exercise" as const);
      });

    const rows = [
      ...makeRun("2025-01-01", 10), // 10 days
      ...makeRun("2025-02-15", 6),  // 6 days
      ...makeRun("2025-03-10", 1),  // 1 day
      ...makeRun("2025-04-05", 4),  // 4 days
    ];
    const result = computeStreakHistory(rows, today);
    expect(result).toHaveLength(3);
    expect(result[0].length).toBe(10);
    expect(result[1].length).toBe(6);
    expect(result[2].length).toBe(4);
  });

  it("ignores non-exercise entries when splitting runs", () => {
    const rows = [
      row("2025-04-18", "exercise"),
      row("2025-04-19", "water"),
      row("2025-04-20", "exercise"),
    ];
    const result = computeStreakHistory(rows, today);
    expect(result).toHaveLength(2);
    expect(result[0].length).toBe(1);
    expect(result[1].length).toBe(1);
  });
});
