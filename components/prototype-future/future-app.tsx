"use client";

/**
 * THROWAWAY — “Como fica o dtracker no sistema dark crimson?”
 * Estado só em memória. Não ligar a produção.
 */

import { useEffect, useMemo, useState } from "react";
import {
  Calendar,
  ChevronLeft,
  ChevronRight,
  Droplets,
  Dumbbell,
  Home,
  Plus,
  Scale,
  Settings,
  Watch,
  X,
} from "lucide-react";
import {
  formatHrRange,
  formatKcal,
  formatSessionClock,
  formatSleepMinutes,
  formatSteps,
} from "@/lib/health-pulse-format";
import styles from "./future-app.module.css";

type Tab = "home" | "calendar" | "weight" | "settings";
type Kind = "exercise" | "water" | "weight";
type HealthView = null | "day" | "week";
type HealthPeriod = "7d" | "14d";

type HealthSession = {
  recordId: string;
  start: string;
  end: string;
  minutes: number;
  title: string;
};

type HealthDay = {
  date: string;
  steps: number | null;
  activeKcal: number | null;
  hrMinBpm: number | null;
  hrMaxBpm: number | null;
  sleepMinutes: number | null;
  sleepLightMinutes: number | null;
  sleepDeepMinutes: number | null;
  sleepNapMinutes: number | null;
  sessions: HealthSession[];
};

type Entry = {
  id: string;
  date: string;
  kind: Exclude<Kind, "weight">;
  title: string;
  time?: string;
};

const WEEKDAYS = ["D", "S", "T", "Q", "Q", "S", "S"];
const WEEKDAYS_FULL = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];

function pad(n: number) {
  return String(n).padStart(2, "0");
}

function iso(d: Date) {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

function parseIso(s: string) {
  return new Date(`${s}T12:00:00`);
}

function addDays(s: string, n: number) {
  const d = parseIso(s);
  d.setDate(d.getDate() + n);
  return iso(d);
}

/** Último dia com row local + dump Mi Fitness (DADOS.md 10–19 Dez). */
const DUMP_TODAY = "2026-12-20";

function todayIso() {
  return DUMP_TODAY;
}

function hm(hours: number, minutes: number) {
  return hours * 60 + minutes;
}

function session(
  date: string,
  start: string,
  end: string,
  minutes: number,
  title: string
): HealthSession {
  return {
    recordId: `${date}-${start}`,
    start: `${date}T${start}-03:00`,
    end: `${date}T${end}-03:00`,
    minutes,
    title,
  };
}

function monthOf(s: string) {
  return s.slice(0, 7);
}

function formatLong(s: string) {
  const raw = new Intl.DateTimeFormat("pt-BR", {
    weekday: "long",
    day: "numeric",
    month: "long",
  }).format(parseIso(s));
  return raw.charAt(0).toUpperCase() + raw.slice(1);
}

function formatMonth(ym: string) {
  const [y, m] = ym.split("-").map(Number);
  const raw = new Intl.DateTimeFormat("pt-BR", {
    month: "long",
    year: "numeric",
  }).format(new Date(y, m - 1, 1));
  return raw.charAt(0).toUpperCase() + raw.slice(1);
}

function seedEntries(today: string): Entry[] {
  return [
    { id: "e1", date: today, kind: "exercise", title: "Musculação", time: "07:10" },
    { id: "e2", date: today, kind: "water", title: "Água", time: "08:00" },
    { id: "e3", date: today, kind: "water", title: "Água", time: "11:30" },
    { id: "e4", date: addDays(today, -1), kind: "exercise", title: "Corrida 6 km", time: "18:20" },
    { id: "e5", date: addDays(today, -1), kind: "water", title: "Água", time: "09:00" },
    { id: "e6", date: addDays(today, -2), kind: "exercise", title: "Yoga", time: "07:00" },
    { id: "e7", date: addDays(today, -3), kind: "exercise", title: "Musculação", time: "19:00" },
    { id: "e8", date: addDays(today, -4), kind: "exercise", title: "Caminhada", time: "12:15" },
    { id: "e9", date: addDays(today, -6), kind: "exercise", title: "Musculação", time: "07:30" },
  ];
}

function seedWeights(today: string) {
  const out: { date: string; kg: number }[] = [];
  let kg = 87.8;
  for (let i = 29; i >= 0; i--) {
    kg += Math.sin(i * 1.3) * 0.12 - 0.025;
    out.push({ date: addDays(today, -i), kg: Math.round(kg * 10) / 10 });
  }
  return out.map((w) =>
    w.date === "2026-12-10" ? { date: w.date, kg: 87.7 } : w
  );
}

/** Dump HC 20 Dez + row local 20 Dez. Só Mi Fitness. */
function seedHealthDays(_today: string): HealthDay[] {
  return [
    {
      date: "2026-12-10",
      steps: 5186,
      activeKcal: 1015,
      hrMinBpm: 52,
      hrMaxBpm: 118,
      sleepMinutes: null,
      sleepLightMinutes: null,
      sleepDeepMinutes: null,
      sleepNapMinutes: null,
      sessions: [
        session("2026-12-10", "20:27:00", "20:52:00", 24.5, "Corrida"),
        session("2026-12-10", "20:57:00", "21:50:00", 53, "Outro"),
      ],
    },
    {
      date: "2026-12-11",
      steps: 2371,
      activeKcal: 783,
      hrMinBpm: 62,
      hrMaxBpm: 140,
      sleepMinutes: hm(9, 11),
      sleepLightMinutes: hm(7, 9),
      sleepDeepMinutes: hm(2, 1),
      sleepNapMinutes: 36,
      sessions: [
        session("2026-12-11", "21:11:00", "21:45:00", 33.9, "Bicicleta estática"),
        session("2026-12-11", "21:45:00", "22:26:00", 40.6, "Outro"),
      ],
    },
    {
      date: "2026-12-12",
      steps: 11851,
      activeKcal: 855.1,
      hrMinBpm: null,
      hrMaxBpm: null,
      sleepMinutes: hm(10, 4),
      sleepLightMinutes: hm(7, 52),
      sleepDeepMinutes: hm(2, 11),
      sleepNapMinutes: null,
      sessions: [],
    },
    {
      date: "2026-12-13",
      steps: 6407,
      activeKcal: 537.3,
      hrMinBpm: null,
      hrMaxBpm: null,
      sleepMinutes: hm(8, 29),
      sleepLightMinutes: hm(6, 34),
      sleepDeepMinutes: hm(1, 51),
      sleepNapMinutes: hm(2, 3),
      sessions: [],
    },
    {
      date: "2026-12-14",
      steps: 2951,
      activeKcal: 484.5,
      hrMinBpm: null,
      hrMaxBpm: null,
      sleepMinutes: hm(8, 37),
      sleepLightMinutes: hm(6, 42),
      sleepDeepMinutes: hm(1, 51),
      sleepNapMinutes: null,
      sessions: [],
    },
    {
      date: "2026-12-15",
      steps: 1244,
      activeKcal: 362,
      hrMinBpm: null,
      hrMaxBpm: null,
      sleepMinutes: hm(8, 33),
      sleepLightMinutes: hm(6, 37),
      sleepDeepMinutes: hm(1, 53),
      sleepNapMinutes: null,
      sessions: [],
    },
    {
      date: "2026-12-16",
      steps: 1297,
      activeKcal: 448,
      hrMinBpm: null,
      hrMaxBpm: null,
      sleepMinutes: hm(7, 57),
      sleepLightMinutes: hm(6, 16),
      sleepDeepMinutes: hm(1, 41),
      sleepNapMinutes: null,
      sessions: [],
    },
    {
      date: "2026-12-17",
      steps: 7853,
      activeKcal: 784.8,
      hrMinBpm: null,
      hrMaxBpm: null,
      sleepMinutes: hm(6, 10),
      sleepLightMinutes: hm(4, 19),
      sleepDeepMinutes: hm(1, 51),
      sleepNapMinutes: null,
      sessions: [],
    },
    {
      date: "2026-12-18",
      steps: 1867,
      activeKcal: 284,
      hrMinBpm: null,
      hrMaxBpm: null,
      sleepMinutes: hm(8, 16),
      sleepLightMinutes: hm(6, 11),
      sleepDeepMinutes: hm(1, 48),
      sleepNapMinutes: hm(1, 11),
      sessions: [],
    },
    {
      date: "2026-12-19",
      steps: 5133,
      activeKcal: 694.4,
      hrMinBpm: null,
      hrMaxBpm: null,
      sleepMinutes: hm(10, 24),
      sleepLightMinutes: hm(7, 20),
      sleepDeepMinutes: hm(2, 3),
      sleepNapMinutes: null,
      sessions: [],
    },
    {
      date: "2026-12-20",
      steps: 4977,
      activeKcal: 205.9,
      hrMinBpm: 52,
      hrMaxBpm: 132,
      sleepMinutes: null,
      sleepLightMinutes: null,
      sleepDeepMinutes: null,
      sleepNapMinutes: null,
      sessions: [
        session("2026-12-20", "17:06:40", "18:21:03", 74.4, "Bicicleta"),
      ],
    },
  ];
}

const PROTO_PATH = "/prototype/future";

function healthHref(
  view: "day" | "week",
  date: string,
  period?: HealthPeriod
) {
  const q = new URLSearchParams();
  q.set("health", view);
  q.set("date", date);
  if (view === "week") q.set("period", period ?? "7d");
  return `${PROTO_PATH}?${q.toString()}`;
}

function formatBarSteps(n: number | null, compact: boolean): string {
  if (n == null) return "—";
  if (compact && n >= 1000) {
    return `${(n / 1000).toLocaleString("pt-BR", { maximumFractionDigits: 1 })}k`;
  }
  return n.toLocaleString("pt-BR");
}

function formatBarSleep(minutes: number | null): string {
  if (minutes == null) return "—";
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return `${h}h${m.toString().padStart(2, "0")}`;
}

function formatBarTrain(minutes: number, compact: boolean): string {
  if (minutes <= 0) return "—";
  const n = Math.round(minutes);
  return compact ? `${n}` : `${n} min`;
}

function weekdayLetter(date: string) {
  return WEEKDAYS[parseIso(date).getDay()];
}

function pulseiraMeta(day: HealthDay | undefined): string {
  if (!day) return "Sem dados neste dia";
  const parts: string[] = [];
  const steps = formatSteps(day.steps);
  const sleep = formatSleepMinutes(day.sleepMinutes);
  const train = day.sessions.reduce((n, s) => n + s.minutes, 0);
  if (steps) parts.push(`${steps} passos`);
  if (sleep) parts.push(sleep);
  if (train > 0) parts.push(`${Math.round(train)} min treino`);
  return parts.length > 0 ? parts.join(" · ") : "Sem dados neste dia";
}

function PulseiraKpis({ day }: { day: HealthDay | undefined }) {
  const tiles = [
    { label: "Passos", value: formatSteps(day?.steps ?? null) },
    { label: "Calorias", value: formatKcal(day?.activeKcal ?? null) },
    { label: "Sono", value: formatSleepMinutes(day?.sleepMinutes ?? null) },
    {
      label: "Pulso",
      value: formatHrRange(day?.hrMinBpm ?? null, day?.hrMaxBpm ?? null),
    },
  ];
  return (
    <div className={styles.kpis} style={{ gridTemplateColumns: "1fr 1fr" }}>
      {tiles.map((t) => (
        <div key={t.label} className={styles.kpi}>
          <span className={styles.kpiLabel}>{t.label}</span>
          <span
            className={`${styles.kpiValue} ${t.value ? "" : styles.kpiEmpty}`}
          >
            {t.value ?? "sem dados"}
          </span>
        </div>
      ))}
    </div>
  );
}

export function FuturePrototypeApp({
  initialHealth,
  initialDate,
  initialPeriod = "7d",
}: {
  initialHealth: HealthView;
  initialDate?: string;
  initialPeriod?: HealthPeriod;
}) {
  useEffect(() => {
    const hide = () => {
      document.querySelectorAll("nextjs-portal").forEach((n) => {
        (n as HTMLElement).style.display = "none";
      });
    };
    hide();
    const obs = new MutationObserver(hide);
    obs.observe(document.documentElement, { childList: true, subtree: true });
    return () => obs.disconnect();
  }, []);

  const today = useMemo(todayIso, []);
  const dateFromUrl =
    initialDate && /^\d{4}-\d{2}-\d{2}$/.test(initialDate)
      ? initialDate
      : null;
  const [tab, setTab] = useState<Tab>("home");
  const [selected, setSelected] = useState(dateFromUrl ?? today);
  const [month, setMonth] = useState(monthOf(today));
  const [entries, setEntries] = useState(() => seedEntries(today));
  const [weights, setWeights] = useState(() => seedWeights(today));
  const [healthDays] = useState(() => seedHealthDays(today));
  const healthView = initialHealth;
  const healthPeriod = initialPeriod;
  const [goalKg] = useState(85);
  const [period, setPeriod] = useState<"7d" | "30d" | "mes">("7d");
  const [calMode, setCalMode] = useState<"mes" | "semana">("mes");
  const [sheet, setSheet] = useState<null | "log" | "picker">(null);
  const [logKind, setLogKind] = useState<Kind>("exercise");
  const [logText, setLogText] = useState("");
  const [logError, setLogError] = useState("");
  const [draftKg, setDraftKg] = useState(87.1);
  const [healthOn, setHealthOn] = useState(true);
  const [remindOn, setRemindOn] = useState(false);

  const dayEntries = entries.filter((e) => e.date === selected);
  const exercises = dayEntries.filter((e) => e.kind === "exercise");
  const waters = dayEntries.filter((e) => e.kind === "water");
  const weightToday = weights.find((w) => w.date === selected)?.kg ?? null;
  const prevWeight =
    weights
      .filter((w) => w.date < selected)
      .at(-1)?.kg ?? null;
  const delta =
    weightToday != null && prevWeight != null
      ? Math.round((weightToday - prevWeight) * 10) / 10
      : null;
  const streak = useMemo(() => {
    let n = 0;
    let d = selected;
    while (entries.some((e) => e.date === d && e.kind === "exercise")) {
      n += 1;
      d = addDays(d, -1);
    }
    return n;
  }, [entries, selected]);

  const strip = Array.from({ length: 7 }, (_, i) => addDays(today, i - 6));
  const healthByDate = useMemo(
    () => Object.fromEntries(healthDays.map((d) => [d.date, d])),
    [healthDays]
  );
  const healthMarks = useMemo(
    () => new Set(healthDays.map((d) => d.date)),
    [healthDays]
  );
  const viewDate = dateFromUrl ?? selected;
  const selectedHealth = healthByDate[viewDate];

  function shiftMonth(deltaM: number) {
    const [y, m] = month.split("-").map(Number);
    const d = new Date(y, m - 1 + deltaM, 1);
    setMonth(`${d.getFullYear()}-${pad(d.getMonth() + 1)}`);
  }

  function saveLog() {
    if (logKind === "weight") {
      setWeights((ws) => {
        const rest = ws.filter((w) => w.date !== selected);
        return [...rest, { date: selected, kg: draftKg }].sort((a, b) =>
          a.date.localeCompare(b.date)
        );
      });
      setSheet(null);
      setLogText("");
      setLogError("");
      return;
    }
    if (logKind === "exercise" && !logText.trim()) {
      setLogError("Escreva o que treinou.");
      return;
    }
    setEntries((es) => [
      {
        id: crypto.randomUUID(),
        date: selected,
        kind: logKind,
        title: logKind === "water" ? "Água" : logText.trim(),
        time: new Date().toLocaleTimeString("pt-BR", {
          hour: "2-digit",
          minute: "2-digit",
        }),
      },
      ...es,
    ]);
    setSheet(null);
    setLogText("");
    setLogError("");
  }

  const periodWeights = weights.filter((w) => {
    if (period === "7d") return w.date >= addDays(today, -6);
    if (period === "30d") return w.date >= addDays(today, -29);
    return w.date.startsWith(monthOf(today));
  });

  return (
    <div className={styles.root}>
      <div className={styles.banner}>
        <span>
          <strong>Prototype</strong> · futuro
        </span>
        <span>Mi Fitness 10–20 Dez</span>
      </div>

      <div className={styles.scroll}>
        {healthView === "day" ? (
          <HealthDayScreen
            today={today}
            selected={viewDate}
            day={selectedHealth}
          />
        ) : healthView === "week" ? (
          <HealthWeekScreen
            today={today}
            endDate={viewDate}
            period={healthPeriod}
            byDate={healthByDate}
          />
        ) : tab === "home" ? (
          <HomeScreen
            today={today}
            selected={selected}
            strip={strip}
            onSelect={setSelected}
            onOpenPicker={() => setSheet("picker")}
            pulseiraHref={healthHref("day", selected)}
            streak={streak}
            weight={weightToday}
            delta={delta}
            health={selectedHealth}
            exercises={exercises}
            waters={waters}
          />
        ) : tab === "calendar" ? (
          <CalendarScreen
            today={today}
            selected={selected}
            month={month}
            calMode={calMode}
            entries={entries}
            healthMarks={healthMarks}
            health={selectedHealth}
            onMode={setCalMode}
            onMonth={shiftMonth}
            onSelect={setSelected}
            pulseiraHref={healthHref("day", selected)}
            exercises={exercises}
            waters={waters}
          />
        ) : tab === "weight" ? (
          <WeightScreen
            today={today}
            month={monthOf(today)}
            period={period}
            onPeriod={setPeriod}
            weights={periodWeights}
            allWeights={weights}
            goalKg={goalKg}
            selected={selected}
            onSelect={setSelected}
          />
        ) : (
          <SettingsScreen
            healthOn={healthOn}
            remindOn={remindOn}
            onHealth={() => setHealthOn((v) => !v)}
            onRemind={() => setRemindOn((v) => !v)}
            pulseiraHref={healthHref("day", today)}
          />
        )}
      </div>

      {(tab === "home" || tab === "calendar") && !healthView && (
        <button
          type="button"
          className={`${styles.fab} ${styles.focusRing}`}
          aria-label="Registrar entrada"
          onClick={() => {
            setLogKind("exercise");
            setDraftKg(weightToday ?? 87.1);
            setSheet("log");
          }}
        >
          <Plus size={24} aria-hidden />
        </button>
      )}

      <nav className={styles.nav} aria-label="Navegação principal">
        {(
          [
            ["home", "Início", Home],
            ["calendar", "Calendário", Calendar],
            ["weight", "Peso", Scale],
            ["settings", "Ajustes", Settings],
          ] as const
        ).map(([id, label, Icon]) =>
          healthView ? (
            <a
              key={id}
              href={PROTO_PATH}
              target="_top"
              className={styles.navBtn}
            >
              <Icon size={22} strokeWidth={1.85} aria-hidden />
              {label}
            </a>
          ) : (
            <button
              key={id}
              type="button"
              className={`${styles.navBtn} ${styles.focusRing} ${tab === id ? styles.navOn : ""}`}
              aria-current={tab === id ? "page" : undefined}
              onClick={() => setTab(id)}
            >
              <Icon size={22} strokeWidth={tab === id ? 2.35 : 1.85} aria-hidden />
              {label}
            </button>
          )
        )}
      </nav>

      {sheet && (
        <button
          type="button"
          className={styles.scrim}
          aria-label="Fechar"
          onClick={() => setSheet(null)}
        />
      )}

      {sheet === "log" && (
        <div className={styles.sheet} role="dialog" aria-labelledby="log-title">
          <div className={styles.handle} />
          <div className={styles.sectionHead}>
            <h2 id="log-title" className={styles.h2}>
              Registrar
            </h2>
            <button
              type="button"
              className={`${styles.iconBtn} ${styles.focusRing}`}
              aria-label="Fechar"
              onClick={() => setSheet(null)}
            >
              <X size={18} />
            </button>
          </div>
          <p className={styles.meta}>{formatLong(selected)}</p>
          <div className={styles.chips} style={{ marginTop: 16 }}>
            {(
              [
                ["exercise", "Exercício"],
                ["water", "Água"],
                ["weight", "Peso"],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                className={`${styles.chip} ${logKind === id ? styles.chipOn : ""}`}
                onClick={() => {
                  setLogKind(id);
                  setLogError("");
                }}
              >
                {label}
              </button>
            ))}
          </div>
          {logKind === "weight" ? (
            <div className={styles.stepper}>
              <button
                type="button"
                aria-label="Diminuir 0,1 kg"
                onClick={() => setDraftKg((k) => Math.round((k - 0.1) * 10) / 10)}
              >
                −
              </button>
              <span className={styles.kg}>
                {draftKg.toLocaleString("pt-BR", { minimumFractionDigits: 1 })}{" "}
                <span style={{ fontSize: 14, color: "var(--dt-muted)" }}>kg</span>
              </span>
              <button
                type="button"
                aria-label="Aumentar 0,1 kg"
                onClick={() => setDraftKg((k) => Math.round((k + 0.1) * 10) / 10)}
              >
                +
              </button>
            </div>
          ) : logKind === "water" ? (
            <p className={styles.meta} style={{ marginTop: 16 }}>
              Adiciona um copo de água a este dia.
            </p>
          ) : (
            <div className={styles.field}>
              <label htmlFor="ex-desc">O que você treinou?</label>
              <textarea
                id="ex-desc"
                className={`${styles.textarea} ${logError ? styles.inputError : ""}`}
                rows={3}
                placeholder="Musculação, corrida, yoga…"
                value={logText}
                onChange={(e) => {
                  setLogText(e.target.value);
                  setLogError("");
                }}
              />
              {logError ? <p className={styles.err}>{logError}</p> : null}
            </div>
          )}
          <div className={styles.actions}>
            <button
              type="button"
              className={`${styles.btn} ${styles.btnGhost}`}
              onClick={() => setSheet(null)}
            >
              Cancelar
            </button>
            <button type="button" className={styles.btn} onClick={saveLog}>
              Salvar
            </button>
          </div>
        </div>
      )}

      {sheet === "picker" && (
        <DatePickerSheet
          today={today}
          selected={selected}
          month={month}
          entries={entries}
          onMonth={shiftMonth}
          onSelect={(d) => {
            setSelected(d);
            setMonth(monthOf(d));
            setSheet(null);
          }}
          onClose={() => setSheet(null)}
        />
      )}
    </div>
  );
}

function DayStrip({
  today,
  selected,
  strip,
  onSelect,
  hrefFor,
}: {
  today: string;
  selected: string;
  strip: string[];
  onSelect?: (d: string) => void;
  hrefFor?: (d: string) => string;
}) {
  return (
    <div className={styles.strip} role="listbox" aria-label="Últimos 7 dias">
      {strip.map((d) => {
        const dt = parseIso(d);
        const on = d === selected;
        const className = `${styles.dayChip} ${on ? styles.dayChipSelected : ""} ${d === today ? styles.dayChipToday : ""}`;
        const inner = (
          <>
            <span>{WEEKDAYS_FULL[dt.getDay()].slice(0, 3)}</span>
            <strong>{dt.getDate()}</strong>
          </>
        );
        if (hrefFor) {
          return (
            <a
              key={d}
              href={hrefFor(d)}
              target="_top"
              role="option"
              aria-selected={on}
              className={className}
            >
              {inner}
            </a>
          );
        }
        return (
          <button
            key={d}
            type="button"
            role="option"
            aria-selected={on}
            className={className}
            onClick={() => onSelect?.(d)}
          >
            {inner}
          </button>
        );
      })}
    </div>
  );
}

function HomeScreen({
  today,
  selected,
  strip,
  onSelect,
  onOpenPicker,
  pulseiraHref,
  streak,
  weight,
  delta,
  health,
  exercises,
  waters,
}: {
  today: string;
  selected: string;
  strip: string[];
  onSelect: (d: string) => void;
  onOpenPicker: () => void;
  pulseiraHref: string;
  streak: number;
  weight: number | null;
  delta: number | null;
  health: HealthDay | undefined;
  exercises: Entry[];
  waters: Entry[];
}) {
  const isToday = selected === today;
  return (
    <>
      <p className={styles.kicker}>{isToday ? "Hoje" : "Dia"}</p>
      <h1 className={styles.h1}>{formatLong(selected)}</h1>
      <button type="button" className={styles.ghost} onClick={onOpenPicker}>
        Abrir calendário
      </button>

      <DayStrip today={today} selected={selected} strip={strip} onSelect={onSelect} />

      <div className={styles.kpis} style={{ gridTemplateColumns: "1fr 1fr" }}>
        <div className={styles.kpi}>
          <span className={styles.kpiLabel}>Peso</span>
          <span className={styles.kpiValue}>
            {weight != null
              ? weight.toLocaleString("pt-BR", { minimumFractionDigits: 1 })
              : "—"}
          </span>
          <span
            className={`${styles.kpiDelta} ${
              delta != null && Math.abs(delta) >= 0.05
                ? delta > 0
                  ? styles.up
                  : styles.down
                : ""
            }`}
            style={
              delta == null || Math.abs(delta) < 0.05
                ? { color: "var(--dt-muted)" }
                : undefined
            }
          >
            {delta == null || Math.abs(delta) < 0.05
              ? "kg"
              : `${delta > 0 ? "+" : ""}${delta.toLocaleString("pt-BR", {
                  minimumFractionDigits: 1,
                })} kg`}
          </span>
        </div>
        <div className={styles.kpi}>
          <span className={styles.kpiLabel}>Sequência</span>
          <span className={styles.kpiValue}>{streak}</span>
          <span className={styles.kpiDelta} style={{ color: "var(--dt-muted)" }}>
            {streak === 1 ? "dia" : "dias"}
          </span>
        </div>
      </div>

      <PulseiraKpis day={health} />

      <a
        href={pulseiraHref}
        target="_top"
        className={`${styles.card} ${styles.cardNav}`}
        style={{ marginTop: 16 }}
      >
        <div className={styles.iconBubble}>
          <Watch size={18} aria-hidden />
        </div>
        <div>
          <div className={styles.cardTitle}>Pulseira</div>
          <div className={styles.cardMeta}>{pulseiraMeta(health)}</div>
        </div>
        <ChevronRight size={16} className={styles.cardChevron} aria-hidden />
      </a>

      <section className={styles.section}>
        <div className={styles.sectionHead}>
          <h2 className={styles.h2}>Exercícios</h2>
          <span className={styles.meta}>{exercises.length}</span>
        </div>
        {exercises.length === 0 ? (
          <div className={styles.empty}>Nenhum exercício neste dia. Usa o + para registrar.</div>
        ) : (
          <div className={styles.cards}>
            {exercises.map((e, i) => (
              <article key={e.id} className={styles.card}>
                <div className={styles.iconBubble}>
                  <Dumbbell size={18} aria-hidden />
                </div>
                <div>
                  <div className={styles.cardTitle}>
                    {e.title}
                    {isToday && i === 0 ? <span className={styles.badge}>Hoje</span> : null}
                  </div>
                  <div className={styles.cardMeta}>{e.time ?? "—"}</div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <section className={styles.section}>
        <div className={styles.sectionHead}>
          <h2 className={styles.h2}>Água</h2>
          <span className={styles.meta}>{waters.length} copo{waters.length === 1 ? "" : "s"}</span>
        </div>
        {waters.length === 0 ? (
          <div className={styles.empty}>Sem água registrada.</div>
        ) : (
          <div className={styles.cards}>
            {waters.map((e) => (
              <article key={e.id} className={styles.card}>
                <div className={styles.iconBubble}>
                  <Droplets size={18} aria-hidden />
                </div>
                <div>
                  <div className={styles.cardTitle}>Água</div>
                  <div className={styles.cardMeta}>{e.time ?? "—"}</div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </>
  );
}

function CalendarScreen({
  today,
  selected,
  month,
  calMode,
  entries,
  healthMarks,
  health,
  onMode,
  onMonth,
  onSelect,
  pulseiraHref,
  exercises,
  waters,
}: {
  today: string;
  selected: string;
  month: string;
  calMode: "mes" | "semana";
  entries: Entry[];
  healthMarks: Set<string>;
  health: HealthDay | undefined;
  onMode: (m: "mes" | "semana") => void;
  onMonth: (d: number) => void;
  onSelect: (d: string) => void;
  pulseiraHref: string;
  exercises: Entry[];
  waters: Entry[];
}) {
  const exerciseDates = new Set(
    entries.filter((e) => e.kind === "exercise").map((e) => e.date)
  );
  return (
    <>
      <p className={styles.kicker}>Hábitos</p>
      <h1 className={styles.h1}>Calendário</h1>
      <div className={styles.chips} style={{ marginTop: 16 }}>
        <button
          type="button"
          className={`${styles.chip} ${calMode === "mes" ? styles.chipOn : ""}`}
          onClick={() => onMode("mes")}
        >
          Mês
        </button>
        <button
          type="button"
          className={`${styles.chip} ${calMode === "semana" ? styles.chipOn : ""}`}
          onClick={() => onMode("semana")}
        >
          Semana
        </button>
      </div>

      {calMode === "mes" ? (
        <MonthGrid
          today={today}
          selected={selected}
          month={month}
          marks={exerciseDates}
          healthMarks={healthMarks}
          onMonth={onMonth}
          onSelect={onSelect}
        />
      ) : (
        <WeekList
          today={today}
          selected={selected}
          marks={exerciseDates}
          healthMarks={healthMarks}
          onSelect={onSelect}
        />
      )}

      <section className={styles.section}>
        <h2 className={styles.h3}>{formatLong(selected)}</h2>
        <p className={styles.meta}>
          {exercises.length} exercício{exercises.length === 1 ? "" : "s"} · {waters.length} água
        </p>
        <div className={styles.stack}>
          <a href={pulseiraHref} target="_top" className={`${styles.card} ${styles.cardNav}`}>
            <div className={styles.iconBubble}>
              <Watch size={18} aria-hidden />
            </div>
            <div>
              <div className={styles.cardTitle}>Pulseira</div>
              <div className={styles.cardMeta}>{pulseiraMeta(health)}</div>
            </div>
            <ChevronRight size={16} className={styles.cardChevron} aria-hidden />
          </a>
          {exercises.map((e) => (
            <article key={e.id} className={styles.card}>
              <div className={styles.iconBubble}>
                <Dumbbell size={18} />
              </div>
              <div>
                <div className={styles.cardTitle}>{e.title}</div>
                <div className={styles.cardMeta}>{e.time}</div>
              </div>
            </article>
          ))}
        </div>
      </section>
    </>
  );
}

function MonthGrid({
  today,
  selected,
  month,
  marks,
  healthMarks,
  onMonth,
  onSelect,
}: {
  today: string;
  selected: string;
  month: string;
  marks: Set<string>;
  healthMarks?: Set<string>;
  onMonth: (d: number) => void;
  onSelect: (d: string) => void;
}) {
  const [y, m] = month.split("-").map(Number);
  const first = new Date(y, m - 1, 1);
  const start = first.getDay();
  const days = new Date(y, m, 0).getDate();
  const cells: (string | null)[] = [
    ...Array.from({ length: start }, () => null),
    ...Array.from({ length: days }, (_, i) => `${month}-${pad(i + 1)}`),
  ];
  return (
    <>
      <div className={styles.monthNav} style={{ marginTop: 16 }}>
        <button type="button" className={styles.iconBtn} aria-label="Mês anterior" onClick={() => onMonth(-1)}>
          <ChevronLeft size={18} />
        </button>
        <h2 className={styles.h3}>{formatMonth(month)}</h2>
        <button type="button" className={styles.iconBtn} aria-label="Próximo mês" onClick={() => onMonth(1)}>
          <ChevronRight size={18} />
        </button>
      </div>
      <div className={styles.weekdays}>
        {WEEKDAYS.map((w, i) => (
          <span key={`${w}-${i}`}>{w}</span>
        ))}
      </div>
      <div className={styles.grid}>
        {cells.map((d, i) =>
          d ? (
            <button
              key={d}
              type="button"
              className={`${styles.calCell} ${d === today ? styles.calToday : ""} ${d === selected ? styles.calSelected : ""}`}
              onClick={() => onSelect(d)}
            >
              {Number(d.slice(8))}
              {marks.has(d) || healthMarks?.has(d) ? (
                <span className={styles.dots}>
                  {marks.has(d) ? <span className={styles.dot} /> : null}
                  {healthMarks?.has(d) ? (
                    <span className={`${styles.dot} ${styles.dotHealth}`} />
                  ) : null}
                </span>
              ) : null}
            </button>
          ) : (
            <span key={`b-${i}`} className={`${styles.calCell} ${styles.calMuted}`} />
          )
        )}
      </div>
    </>
  );
}

function WeekList({
  today,
  selected,
  marks,
  healthMarks,
  onSelect,
}: {
  today: string;
  selected: string;
  marks: Set<string>;
  healthMarks: Set<string>;
  onSelect: (d: string) => void;
}) {
  const days = Array.from({ length: 7 }, (_, i) => addDays(today, i - 6));
  return (
    <div className={styles.stack}>
      {days.map((d) => (
        <button
          key={d}
          type="button"
          className={styles.card}
          onClick={() => onSelect(d)}
          style={
            d === selected
              ? { borderColor: "var(--dt-red)", boxShadow: "0 0 16px rgba(229,9,20,.25)" }
              : undefined
          }
        >
          <div className={styles.iconBubble}>
            {parseIso(d).getDate()}
          </div>
          <div>
            <div className={styles.cardTitle} style={{ textTransform: "capitalize" }}>
              {WEEKDAYS_FULL[parseIso(d).getDay()]}
              {d === today ? " · hoje" : ""}
            </div>
            <div className={styles.cardMeta}>
              {marks.has(d) ? "exercício" : "sem treino"}
              {healthMarks.has(d) ? " · pulseira" : ""}
            </div>
          </div>
        </button>
      ))}
    </div>
  );
}

function WeightScreen({
  today,
  month,
  period,
  onPeriod,
  weights,
  allWeights,
  goalKg,
  selected,
  onSelect,
}: {
  today: string;
  month: string;
  period: "7d" | "30d" | "mes";
  onPeriod: (p: "7d" | "30d" | "mes") => void;
  weights: { date: string; kg: number }[];
  allWeights: { date: string; kg: number }[];
  goalKg: number;
  selected: string;
  onSelect: (d: string) => void;
}) {
  const last = weights.at(-1);
  const first = weights[0];
  const diff =
    last && first ? Math.round((last.kg - first.kg) * 10) / 10 : null;
  const byDate = Object.fromEntries(allWeights.map((w) => [w.date, w.kg]));

  return (
    <>
      <p className={styles.kicker}>Tendência</p>
      <h1 className={styles.h1}>Peso</h1>
      <div className={styles.chips} style={{ marginTop: 16 }}>
        {(
          [
            ["7d", "7 dias"],
            ["30d", "30 dias"],
            ["mes", "Mês"],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            className={`${styles.chip} ${period === id ? styles.chipOn : ""}`}
            onClick={() => onPeriod(id)}
          >
            {label}
          </button>
        ))}
      </div>

      <div className={styles.kpis} style={{ gridTemplateColumns: "1fr 1fr" }}>
        <div className={styles.kpi}>
          <span className={styles.kpiLabel}>Atual</span>
          <span className={styles.kpiValue} style={{ fontSize: 32 }}>
            {last
              ? last.kg.toLocaleString("pt-BR", { minimumFractionDigits: 1 })
              : "—"}
          </span>
          <span className={styles.kpiDelta} style={{ color: "var(--dt-muted)" }}>
            meta {goalKg.toLocaleString("pt-BR", { minimumFractionDigits: 1 })} kg
          </span>
        </div>
        <div className={styles.kpi}>
          <span className={styles.kpiLabel}>Variação</span>
          <span
            className={styles.kpiValue}
            style={{
              fontSize: 32,
              color: diff != null && diff > 0 ? "var(--dt-danger)" : "var(--dt-success)",
            }}
          >
            {diff == null
              ? "—"
              : `${diff > 0 ? "+" : ""}${diff.toLocaleString("pt-BR", { minimumFractionDigits: 1 })}`}
          </span>
          <span className={styles.kpiDelta} style={{ color: "var(--dt-muted)" }}>
            no período
          </span>
        </div>
      </div>

      <div className={styles.chartCard}>
        <div className={styles.chartHead}>
          <span className={styles.chartLabel}>kg ao longo do tempo</span>
          <span className={styles.chartLabel}>
            {last
              ? `${last.kg.toLocaleString("pt-BR", { minimumFractionDigits: 1 })} kg`
              : ""}
          </span>
        </div>
        <WeightChart points={weights} />
        <div className={styles.legend}>
          <span>{weights[0]?.date.slice(8)}</span>
          <span>{weights.at(-1)?.date.slice(8)}</span>
        </div>
      </div>

      <section className={styles.section}>
        <h2 className={styles.h3}>{formatMonth(month)}</h2>
        <WeightMonth
          today={today}
          selected={selected}
          month={month}
          byDate={byDate}
          onSelect={onSelect}
        />
      </section>
    </>
  );
}

function WeightChart({ points }: { points: { date: string; kg: number }[] }) {
  if (points.length < 2) return null;
  const w = 320;
  const h = 160;
  const padX = 8;
  const padY = 16;
  const min = Math.min(...points.map((p) => p.kg)) - 0.3;
  const max = Math.max(...points.map((p) => p.kg)) + 0.3;
  const xs = points.map((_, i) => padX + (i / (points.length - 1)) * (w - padX * 2));
  const ys = points.map(
    (p) => padY + (1 - (p.kg - min) / (max - min)) * (h - padY * 2)
  );
  const line = xs.map((x, i) => `${i === 0 ? "M" : "L"}${x},${ys[i]}`).join(" ");
  const area = `${line} L${xs.at(-1)},${h} L${xs[0]},${h} Z`;
  return (
    <svg className={styles.chart} viewBox={`0 0 ${w} ${h}`} aria-hidden>
      {[0.25, 0.5, 0.75].map((t) => (
        <line
          key={t}
          x1={padX}
          x2={w - padX}
          y1={padY + t * (h - padY * 2)}
          y2={padY + t * (h - padY * 2)}
          stroke="#222228"
          strokeWidth="1"
        />
      ))}
      <path d={area} fill="url(#dtGlow)" />
      <path d={line} fill="none" stroke="#E50914" strokeWidth="2.5" />
      <circle
        cx={xs.at(-1)}
        cy={ys.at(-1)}
        r="5"
        fill="#FF2A3B"
        stroke="#fff"
        strokeWidth="1.5"
      />
      <defs>
        <linearGradient id="dtGlow" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#E50914" stopOpacity="0.35" />
          <stop offset="100%" stopColor="#E50914" stopOpacity="0" />
        </linearGradient>
      </defs>
    </svg>
  );
}

function WeightMonth({
  today,
  selected,
  month,
  byDate,
  onSelect,
}: {
  today: string;
  selected: string;
  month: string;
  byDate: Record<string, number>;
  onSelect: (d: string) => void;
}) {
  const [y, m] = month.split("-").map(Number);
  const start = new Date(y, m - 1, 1).getDay();
  const days = new Date(y, m, 0).getDate();
  const cells: (string | null)[] = [
    ...Array.from({ length: start }, () => null),
    ...Array.from({ length: days }, (_, i) => `${month}-${pad(i + 1)}`),
  ];
  return (
    <>
      <div className={styles.weekdays}>
        {WEEKDAYS.map((w, i) => (
          <span key={`${w}-${i}`}>{w}</span>
        ))}
      </div>
      <div className={styles.grid}>
        {cells.map((d, i) =>
          d ? (
            <button
              key={d}
              type="button"
              className={`${styles.calCell} ${d === today ? styles.calToday : ""} ${d === selected ? styles.calSelected : ""}`}
              onClick={() => onSelect(d)}
            >
              {Number(d.slice(8))}
              {byDate[d] != null ? (
                <span className={styles.calWeight}>
                  {byDate[d].toLocaleString("pt-BR", { minimumFractionDigits: 1 })}
                </span>
              ) : null}
            </button>
          ) : (
            <span key={`b-${i}`} className={`${styles.calCell} ${styles.calMuted}`} />
          )
        )}
      </div>
    </>
  );
}

function HealthDayScreen({
  today,
  selected,
  day,
}: {
  today: string;
  selected: string;
  day: HealthDay | undefined;
}) {
  const strip = Array.from({ length: 7 }, (_, i) => addDays(selected, i - 6));
  const light = day?.sleepLightMinutes ?? 0;
  const deep = day?.sleepDeepMinutes ?? 0;
  const sleepTotal = light + deep;
  return (
    <>
      <div className={styles.pageHead}>
        <a href={PROTO_PATH} target="_top" className={styles.iconBtn} aria-label="Voltar">
          <ChevronLeft size={18} />
        </a>
        <div className={styles.pageHeadText}>
          <p className={styles.kicker}>Pulseira</p>
          <h1 className={styles.h1}>{formatLong(selected)}</h1>
        </div>
      </div>

      <DayStrip
        today={today}
        selected={selected}
        strip={strip}
        hrefFor={(d) => healthHref("day", d)}
      />

      <PulseiraKpis day={day} />

      {!day ? (
        <p className={styles.meta} style={{ marginTop: 12 }}>
          Abre o Mi Fitness um minuto e volta a sincronizar.
        </p>
      ) : (
        <>
          <section className={styles.section}>
            <div className={styles.sectionHead}>
              <h2 className={styles.h2}>Sono</h2>
              <span className={styles.meta}>
                {formatSleepMinutes(day.sleepMinutes) ?? "sem dados"}
              </span>
            </div>
            {day.sleepMinutes == null ? (
              <div className={styles.empty}>
                Sem sono neste dia. A pulseira só envia a noite depois de
                acordares.
              </div>
            ) : (
              <>
                {sleepTotal > 0 ? (
                  <div className={styles.sleepBar} aria-hidden>
                    <span
                      className={styles.sleepLight}
                      style={{ flex: Math.max(light, 1) }}
                    />
                    <span
                      className={styles.sleepDeep}
                      style={{ flex: Math.max(deep, 1) }}
                    />
                  </div>
                ) : null}
                <div className={styles.chartLegend}>
                  <span className={styles.legendItem}>
                    <span
                      className={styles.legendSwatch}
                      style={{ background: "#5b5b6a" }}
                    />
                    Leve {formatSleepMinutes(day.sleepLightMinutes) ?? "—"}
                  </span>
                  <span className={styles.legendItem}>
                    <span
                      className={styles.legendSwatch}
                      style={{ background: "var(--dt-red)" }}
                    />
                    Fundo {formatSleepMinutes(day.sleepDeepMinutes) ?? "—"}
                  </span>
                  {day.sleepNapMinutes ? (
                    <span className={styles.legendItem}>
                      Sesta {formatSleepMinutes(day.sleepNapMinutes)}
                    </span>
                  ) : null}
                </div>
              </>
            )}
          </section>

          <section className={styles.section}>
            <div className={styles.sectionHead}>
              <h2 className={styles.h2}>Treinos da pulseira</h2>
              <span className={styles.meta}>{day.sessions.length}</span>
            </div>
            <p className={styles.meta} style={{ margin: "0 0 12px" }}>
              Detectados pela Mi Band. Não são o 💪 manual.
            </p>
            {day.sessions.length === 0 ? (
              <div className={styles.empty}>
                Nenhum treino da pulseira neste dia. O 💪 continua a ser o tap
                manual.
              </div>
            ) : (
              <div className={styles.cards}>
                {day.sessions.map((s) => (
                  <article key={s.recordId} className={styles.card}>
                    <div className={styles.iconBubble}>
                      <Watch size={18} aria-hidden />
                    </div>
                    <div>
                      <div className={styles.cardTitle}>{s.title}</div>
                      <div className={styles.cardMeta}>
                        {formatSessionClock(s.start)} · {Math.round(s.minutes)} min
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        </>
      )}

      <a
        href={healthHref("week", selected)}
        target="_top"
        className={`${styles.btn} ${styles.btnGhost}`}
        style={{ marginTop: 24, width: "100%" }}
      >
        Ver 7 dias
      </a>
    </>
  );
}

function HealthWeekScreen({
  today,
  endDate,
  period,
  byDate,
}: {
  today: string;
  endDate: string;
  period: HealthPeriod;
  byDate: Record<string, HealthDay>;
}) {
  const span = period === "7d" ? 7 : 14;
  const compact = period === "14d";
  const end = endDate <= today ? endDate : today;
  const dates = Array.from({ length: span }, (_, i) =>
    addDays(end, i - (span - 1))
  );
  const present = dates
    .map((d) => byDate[d])
    .filter((d): d is HealthDay => Boolean(d));
  const avgSteps =
    present.filter((d) => d.steps != null).length > 0
      ? Math.round(
          present.reduce((n, d) => n + (d.steps ?? 0), 0) /
            present.filter((d) => d.steps != null).length
        )
      : null;
  const avgSleep =
    present.filter((d) => d.sleepMinutes != null).length > 0
      ? Math.round(
          present.reduce((n, d) => n + (d.sleepMinutes ?? 0), 0) /
            present.filter((d) => d.sleepMinutes != null).length
        )
      : null;
  const trainMinutes = (d: string) =>
    (byDate[d]?.sessions ?? []).reduce((n, s) => n + s.minutes, 0);
  const totalTrain = dates.reduce((n, d) => n + trainMinutes(d), 0);
  const maxSteps = Math.max(1, ...dates.map((d) => byDate[d]?.steps ?? 0));
  const maxSleep = Math.max(
    1,
    ...dates.map((d) => byDate[d]?.sleepMinutes ?? 0)
  );
  const maxTrain = Math.max(1, ...dates.map((d) => trainMinutes(d)));

  return (
    <>
      <div className={styles.pageHead}>
        <a
          href={healthHref("day", end)}
          target="_top"
          className={styles.iconBtn}
          aria-label="Voltar"
        >
          <ChevronLeft size={18} />
        </a>
        <div className={styles.pageHeadText}>
          <p className={styles.kicker}>Pulseira</p>
          <h1 className={styles.h1}>Tendência</h1>
        </div>
      </div>

      <div className={styles.chips} style={{ marginTop: 16 }}>
        {(
          [
            ["7d", "7 dias"],
            ["14d", "14 dias"],
          ] as const
        ).map(([id, label]) => (
          <a
            key={id}
            href={healthHref("week", end, id)}
            target="_top"
            className={`${styles.chip} ${period === id ? styles.chipOn : ""}`}
          >
            {label}
          </a>
        ))}
      </div>

      <div className={styles.kpis} style={{ gridTemplateColumns: "1fr 1fr 1fr" }}>
        <div className={styles.kpi}>
          <span className={styles.kpiLabel}>Média passos</span>
          <span className={styles.kpiValue}>{formatSteps(avgSteps) ?? "—"}</span>
        </div>
        <div className={styles.kpi}>
          <span className={styles.kpiLabel}>Média sono</span>
          <span className={styles.kpiValue}>
            {formatSleepMinutes(avgSleep) ?? "—"}
          </span>
        </div>
        <div className={styles.kpi}>
          <span className={styles.kpiLabel}>Total treino</span>
          <span className={styles.kpiValue}>
            {totalTrain > 0 ? `${Math.round(totalTrain)} min` : "—"}
          </span>
        </div>
      </div>

      <div className={styles.chartCard}>
        <div className={styles.chartHead}>
          <span className={styles.chartLabel}>Passos por dia</span>
        </div>
        <div className={styles.bars}>
          {dates.map((d) => {
            const steps = byDate[d]?.steps;
            const h = steps == null ? 2 : Math.max(8, (steps / maxSteps) * 100);
            return (
              <a
                key={d}
                href={healthHref("day", d)}
                target="_top"
                className={styles.barCol}
                aria-label={`${d} ${formatSteps(steps ?? null) ?? "sem dados"}`}
              >
                <span className={styles.barVal}>
                  {formatBarSteps(steps, compact)}
                </span>
                <span className={styles.barGrow}>
                  <span
                    className={`${styles.bar} ${steps == null ? styles.barMuted : ""}`}
                    style={{ height: `${h}%` }}
                  />
                </span>
                <span className={styles.barLab}>
                  <span>{weekdayLetter(d)}</span>
                  {d.slice(8)}
                </span>
              </a>
            );
          })}
        </div>
      </div>

      <div className={styles.chartCard}>
        <div className={styles.chartHead}>
          <span className={styles.chartLabel}>Sono da noite</span>
        </div>
        <div className={styles.bars}>
          {dates.map((d) => {
            const row = byDate[d];
            const sleep = row?.sleepMinutes;
            const light = row?.sleepLightMinutes ?? 0;
            const deep = row?.sleepDeepMinutes ?? 0;
            const h = sleep == null ? 2 : Math.max(8, (sleep / maxSleep) * 100);
            return (
              <a
                key={d}
                href={healthHref("day", d)}
                target="_top"
                className={styles.barCol}
                aria-label={`${d} ${formatSleepMinutes(sleep ?? null) ?? "sem dados"}`}
              >
                <span className={styles.barVal}>{formatBarSleep(sleep)}</span>
                <span className={styles.barGrow}>
                  {sleep == null ? (
                    <span
                      className={`${styles.bar} ${styles.barMuted}`}
                      style={{ height: "8px" }}
                    />
                  ) : (
                    <span className={styles.barStack} style={{ height: `${h}%` }}>
                      <span
                        className={`${styles.barSeg} ${styles.sleepDeep}`}
                        style={{ flex: Math.max(deep, 1) }}
                      />
                      <span
                        className={`${styles.barSeg} ${styles.sleepLight}`}
                        style={{ flex: Math.max(light, 1) }}
                      />
                    </span>
                  )}
                </span>
                <span className={styles.barLab}>
                  <span>{weekdayLetter(d)}</span>
                  {d.slice(8)}
                </span>
              </a>
            );
          })}
        </div>
        <div className={styles.chartLegend}>
          <span className={styles.legendItem}>
            <span className={styles.legendSwatch} style={{ background: "#5b5b6a" }} />
            Leve
          </span>
          <span className={styles.legendItem}>
            <span
              className={styles.legendSwatch}
              style={{ background: "var(--dt-red)" }}
            />
            Fundo
          </span>
        </div>
      </div>

      <div className={styles.chartCard}>
        <div className={styles.chartHead}>
          <span className={styles.chartLabel}>
            {compact ? "Minutos de treino" : "Treino da pulseira"}
          </span>
        </div>
        <div className={styles.bars}>
          {dates.map((d) => {
            const mins = trainMinutes(d);
            const h = mins <= 0 ? 2 : Math.max(8, (mins / maxTrain) * 100);
            return (
              <a
                key={d}
                href={healthHref("day", d)}
                target="_top"
                className={styles.barCol}
                aria-label={`${d} ${mins > 0 ? `${Math.round(mins)} min` : "sem treino da pulseira"}`}
              >
                <span className={styles.barVal}>
                  {formatBarTrain(mins, compact)}
                </span>
                <span className={styles.barGrow}>
                  <span
                    className={`${styles.bar} ${styles.barTrain} ${mins <= 0 ? styles.barMuted : ""}`}
                    style={{ height: `${h}%` }}
                  />
                </span>
                <span className={styles.barLab}>
                  <span>{weekdayLetter(d)}</span>
                  {d.slice(8)}
                </span>
              </a>
            );
          })}
        </div>
        <p className={styles.chartHint}>
          Só o que a pulseira gravou. O 💪 da home não entra.
        </p>
      </div>
    </>
  );
}

function SettingsScreen({
  healthOn,
  remindOn,
  onHealth,
  onRemind,
  pulseiraHref,
}: {
  healthOn: boolean;
  remindOn: boolean;
  onHealth: () => void;
  onRemind: () => void;
  pulseiraHref: string;
}) {
  return (
    <>
      <p className={styles.kicker}>Conta</p>
      <h1 className={styles.h1}>Ajustes</h1>
      <div className={styles.profile} style={{ marginTop: 16 }}>
        <div className={styles.avatar} aria-hidden>
          R
        </div>
        <div>
          <div className={styles.h3}>Rafael</div>
          <p className={styles.meta}>protótipo · dump Mi Fitness 10–20 Dez</p>
        </div>
      </div>
      <div className={styles.stack}>
        <div className={styles.toggleRow}>
          <div>
            <div className={styles.h3}>Health Connect</div>
            <p className={styles.meta}>Sincronizar passos e treinos (spike)</p>
          </div>
          <button
            type="button"
            role="switch"
            aria-label="Health Connect"
            aria-checked={healthOn}
            className={`${styles.toggle} ${healthOn ? styles.toggleOn : ""}`}
            onClick={onHealth}
          >
            <span className={styles.knob} />
          </button>
        </div>
        {healthOn ? (
          <a href={pulseiraHref} target="_top" className={`${styles.card} ${styles.cardNav}`}>
            <div className={styles.iconBubble}>
              <Watch size={18} aria-hidden />
            </div>
            <div>
              <div className={styles.cardTitle}>Dados da pulseira</div>
              <div className={styles.cardMeta}>Passos, sono, pulso e treinos</div>
            </div>
            <ChevronRight size={16} className={styles.cardChevron} aria-hidden />
          </a>
        ) : null}
        <div className={styles.toggleRow}>
          <div>
            <div className={styles.h3}>Lembrete diário</div>
            <p className={styles.meta}>23:00 · últimas 24 h</p>
          </div>
          <button
            type="button"
            role="switch"
            aria-label="Lembrete diário"
            aria-checked={remindOn}
            className={`${styles.toggle} ${remindOn ? styles.toggleOn : ""}`}
            onClick={onRemind}
          >
            <span className={styles.knob} />
          </button>
        </div>
      </div>
      <button
        type="button"
        className={`${styles.btn} ${styles.btnGhost}`}
        style={{ marginTop: 24, width: "100%" }}
        disabled
      >
        Sair (desligado no protótipo)
      </button>
    </>
  );
}

function DatePickerSheet({
  today,
  selected,
  month,
  entries,
  onMonth,
  onSelect,
  onClose,
}: {
  today: string;
  selected: string;
  month: string;
  entries: Entry[];
  onMonth: (d: number) => void;
  onSelect: (d: string) => void;
  onClose: () => void;
}) {
  const marks = new Set(entries.filter((e) => e.kind === "exercise").map((e) => e.date));
  return (
    <div className={styles.sheet} role="dialog" aria-labelledby="pick-title">
      <div className={styles.handle} />
      <div className={styles.sectionHead}>
        <h2 id="pick-title" className={styles.h3}>
          Selecionar data
        </h2>
        <button type="button" className={styles.iconBtn} aria-label="Fechar" onClick={onClose}>
          <X size={18} />
        </button>
      </div>
      <div className={styles.chips}>
        <button type="button" className={`${styles.chip} ${styles.chipOn}`} onClick={() => onSelect(today)}>
          Hoje
        </button>
        <button type="button" className={styles.chip} onClick={() => onSelect(addDays(today, -1))}>
          Ontem
        </button>
      </div>
      <MonthGrid
        today={today}
        selected={selected}
        month={month}
        marks={marks}
        onMonth={onMonth}
        onSelect={onSelect}
      />
      <div className={styles.actions}>
        <button type="button" className={`${styles.btn} ${styles.btnGhost}`} onClick={onClose}>
          Limpar
        </button>
        <button type="button" className={styles.btn} onClick={onClose}>
          Aplicar data
        </button>
      </div>
    </div>
  );
}
