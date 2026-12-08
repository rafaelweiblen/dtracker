import { describe, it, expect } from "vitest";
import {
  WEEKDAYS,
  prevMonth,
  nextMonth,
  formatKg,
  formatMonthTitle,
  monthCells,
  isNextMonthDisabled,
  shouldFetchMonth,
  visibleWeights,
  cellPresentation,
} from "@/lib/weight-month-calendar";

describe("prevMonth / nextMonth", () => {
  it("recua um mês dentro do mesmo ano", () => {
    expect(prevMonth("2026-12")).toBe("2026-11");
  });

  it("recua de Janeiro para Dezembro do ano anterior", () => {
    expect(prevMonth("2026-01")).toBe("2025-12");
  });

  it("avança um mês dentro do mesmo ano", () => {
    expect(nextMonth("2026-11")).toBe("2026-12");
  });

  it("avança de Dezembro para Janeiro do ano seguinte", () => {
    expect(nextMonth("2025-12")).toBe("2026-01");
  });

  it("dois recuos consecutivos caem dois meses", () => {
    expect(prevMonth(prevMonth("2026-12"))).toBe("2026-10");
  });
});

describe("WEEKDAYS", () => {
  it("começa no domingo e cobre os sete dias em pt", () => {
    expect(WEEKDAYS).toEqual(["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"]);
  });
});

describe("monthCells", () => {
  it("Novembro 2026 começa no domingo: zero células em branco e 30 dias", () => {
    const cells = monthCells("2026-11");
    expect(cells.filter((c) => c.date == null)).toHaveLength(0);
    const dated = cells.filter((c) => c.date != null);
    expect(dated).toHaveLength(30);
    expect(dated[0]?.date).toBe("2026-11-01");
    expect(dated[29]?.date).toBe("2026-11-30");
  });

  it("Dezembro 2026 começa na terça: duas células em branco e 31 dias", () => {
    const cells = monthCells("2026-12");
    expect(cells.slice(0, 2).every((c) => c.date == null)).toBe(true);
    const dated = cells.filter((c) => c.date != null);
    expect(dated).toHaveLength(31);
    expect(dated[0]?.date).toBe("2026-12-01");
    expect(dated[30]?.date).toBe("2026-12-31");
  });
});

describe("formatKg", () => {
  it("usa locale pt-BR com no máximo uma casa decimal", () => {
    expect(formatKg(75)).toBe("75");
    expect(formatKg(72.4)).toBe("72,4");
  });
});

describe("formatMonthTitle", () => {
  it("devolve mês longo e ano em pt-BR", () => {
    expect(formatMonthTitle("2026-11").toLowerCase()).toBe("novembro de 2026");
    expect(formatMonthTitle("2026-12").toLowerCase()).toBe("dezembro de 2026");
  });
});

describe("isNextMonthDisabled", () => {
  it("desactiva no mês de today e permite meses anteriores", () => {
    expect(isNextMonthDisabled("2026-12", "2026-12-08")).toBe(true);
    expect(isNextMonthDisabled("2026-11", "2026-12-08")).toBe(false);
  });
});

describe("shouldFetchMonth", () => {
  it("pede a API quando o mês ainda não está em cache", () => {
    expect(shouldFetchMonth({}, "2026-11", "2026-12")).toBe(true);
  });

  it("não pede de novo um mês já em cache", () => {
    expect(
      shouldFetchMonth({ "2026-11": { "2026-11-02": 81.5 } }, "2026-11", "2026-12")
    ).toBe(false);
  });

  it("nunca pede um mês posterior ao mês de today", () => {
    expect(shouldFetchMonth({}, "2027-01", "2026-12")).toBe(false);
  });
});

describe("visibleWeights", () => {
  it("devolve {} quando o mês visível não tem cache (fetch falhou ou vazio)", () => {
    expect(visibleWeights({}, "2026-11")).toEqual({});
    expect(visibleWeights({ "2026-11": {} }, "2026-11")).toEqual({});
  });

  it("lê só o mapa do mês visível, não o dos outros meses", () => {
    const byMonth = {
      "2026-11": { "2026-11-02": 81.5 },
      "2026-12": { "2026-12-08": 75 },
    };
    expect(visibleWeights(byMonth, "2026-11")).toEqual({ "2026-11-02": 81.5 });
    expect(visibleWeights(byMonth, "2026-10")).toEqual({});
  });
});

describe("cellPresentation", () => {
  const today = "2026-12-08";

  it("hoje com peso: anel de hoje, não futuro, kg formatado", () => {
    expect(cellPresentation("2026-12-08", today, 75)).toEqual({
      day: 8,
      isToday: true,
      isFuture: false,
      weightLabel: "75",
    });
  });

  it("dia passado sem peso mostra ·", () => {
    expect(cellPresentation("2026-12-07", today, undefined)).toEqual({
      day: 7,
      isToday: false,
      isFuture: false,
      weightLabel: "·",
    });
  });

  it("dia futuro está atenuável, sem kg mesmo que exista valor", () => {
    expect(cellPresentation("2026-12-09", today, 80)).toEqual({
      day: 9,
      isToday: false,
      isFuture: true,
      weightLabel: "·",
    });
  });

  it("mês anterior nunca é futuro; mostra kg quando existe", () => {
    expect(cellPresentation("2026-11-15", today, 72.4)).toEqual({
      day: 15,
      isToday: false,
      isFuture: false,
      weightLabel: "72,4",
    });
  });
});
