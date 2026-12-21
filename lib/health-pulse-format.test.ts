import { describe, expect, it } from "vitest";
import {
  formatHrRange,
  formatKcal,
  formatSessionClock,
  formatSleepMinutes,
  formatSteps,
  healthDayToView,
  shouldSuggestMiFitness,
} from "./health-pulse-format";

describe("health pulse format", () => {
  it("does not invent zeros for missing metrics", () => {
    expect(formatSteps(null)).toBeNull();
    expect(formatKcal(null)).toBeNull();
    expect(formatSleepMinutes(null)).toBeNull();
    expect(formatHrRange(null, null)).toBeNull();
  });

  it("formats steps, kcal, sleep and hr", () => {
    expect(formatSteps(2371)).toBe((2371).toLocaleString("pt-BR"));
    expect(formatKcal(694.4)).toBe(
      `${Math.round(694.4).toLocaleString("pt-BR")} kcal`
    );
    expect(formatSleepMinutes(509)).toBe("8 h 29 min");
    expect(formatSleepMinutes(40)).toBe("40 min");
    expect(formatHrRange(62, 140)).toBe("62–140 bpm");
  });

  it("suggests Mi Fitness only when steps and sleep are both missing", () => {
    const empty = healthDayToView({
      steps: null,
      activeKcal: 10,
      hrMinBpm: null,
      hrMaxBpm: null,
      sleepMinutes: null,
      sessionsJson: "[]",
    });
    expect(shouldSuggestMiFitness(empty)).toBe(true);
    expect(
      shouldSuggestMiFitness(
        healthDayToView({
          steps: 100,
          activeKcal: null,
          hrMinBpm: null,
          hrMaxBpm: null,
          sleepMinutes: null,
          sessionsJson: "[]",
        })
      )
    ).toBe(false);
    expect(shouldSuggestMiFitness(null)).toBe(false);
  });

  it("parses sessions without creating entries", () => {
    const view = healthDayToView({
      steps: 1,
      activeKcal: null,
      hrMinBpm: null,
      hrMaxBpm: null,
      sleepMinutes: 60,
      sessionsJson: JSON.stringify([
        {
          recordId: "ex-1",
          start: "2026-12-11T21:11:00-03:00",
          end: "2026-12-11T21:45:00-03:00",
          minutes: 33.9,
          exerciseType: 9,
        },
      ]),
    });
    expect(view?.sessions).toHaveLength(1);
    expect(view?.sessions[0]?.minutes).toBe(33.9);
  });

  it("formats a single hr bound and ignores invalid session json", () => {
    expect(formatHrRange(72, null)).toBe("72 bpm");
    expect(formatHrRange(null, 140)).toBe("140 bpm");
    expect(healthDayToView(null)).toBeNull();
    expect(
      healthDayToView({
        steps: 0,
        activeKcal: null,
        hrMinBpm: null,
        hrMaxBpm: null,
        sleepMinutes: null,
        sessionsJson: "not-json",
      })?.sessions
    ).toEqual([]);
    expect(
      healthDayToView({
        steps: 0,
        activeKcal: null,
        hrMinBpm: null,
        hrMaxBpm: null,
        sleepMinutes: null,
        sessionsJson: JSON.stringify([{ start: 1, minutes: "x" }]),
      })?.sessions
    ).toEqual([]);
    expect(formatSessionClock("not-a-date")).toBe("not-a-date");
    expect(formatSessionClock("2026-12-11T21:11:00-03:00")).toMatch(
      /^\d{2}:\d{2}$/
    );
  });
});
