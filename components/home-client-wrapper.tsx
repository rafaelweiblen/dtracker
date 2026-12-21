"use client";

import { useState, type ReactNode } from "react";
import { WeightCard } from "./weight-card";
import { StreakBar } from "./streak-bar";
import { DailyLog } from "./daily-log";
import { EditWeightBottomSheet } from "./edit-weight-bottom-sheet";
import type { Entry } from "@/db/schema";

interface HomeClientWrapperProps {
  initialTodayWeight: number | null;
  previousWeight: number | null;
  initialEntries: Entry[];
  date: string;
  exerciseStreak?: number;
  belowMetrics?: ReactNode;
}

export function HomeClientWrapper({
  initialTodayWeight,
  previousWeight,
  initialEntries,
  date,
  exerciseStreak,
  belowMetrics,
}: HomeClientWrapperProps) {
  const [todayWeight, setTodayWeight] = useState(initialTodayWeight);
  const [editingWeight, setEditingWeight] = useState(false);
  const isToday = date === new Date().toISOString().slice(0, 10);

  return (
    <div className="flex flex-col gap-5">
      <div
        className={
          exerciseStreak != null ? "grid grid-cols-2 gap-2" : undefined
        }
      >
        {exerciseStreak != null ? (
          <StreakBar exerciseStreak={exerciseStreak} />
        ) : null}
        <WeightCard
          weight={todayWeight}
          previousWeight={previousWeight}
          onEdit={() => setEditingWeight(true)}
          isToday={isToday}
        />
      </div>
      {belowMetrics}
      <DailyLog
        initialEntries={initialEntries}
        date={date}
        currentWeight={todayWeight}
        onWeightSaved={setTodayWeight}
      />
      <EditWeightBottomSheet
        open={editingWeight}
        onClose={() => setEditingWeight(false)}
        date={date}
        initialWeight={todayWeight}
        onSuccess={(weight, savedDate) => {
          if (savedDate === date) setTodayWeight(weight);
        }}
        onDelete={() => setTodayWeight(null)}
      />
    </div>
  );
}
