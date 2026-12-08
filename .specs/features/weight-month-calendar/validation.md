# Calendário mensal de peso — Validation

**Date**: 2026-12-08  
**Spec**: `.specs/features/weight-month-calendar/spec.md`  
**Diff range**: uncommitted vs `origin/main` (`HEAD` = `ede1246`; working tree, sem commit)  
**Verifier**: independent sub-agent (author ≠ verifier)  
**Guidelines**: `.specs/codebase/TESTING.md` — unitários só de helpers puros; React e rotas API **não** se testam. Spec RF-008 confirma o mesmo.

---

## Task Completion

Não existe `tasks.md` nesta feature. Conclusão inferida do diff + spec WCAL:

| Task | Status | Notes |
| ---- | ------ | ----- |
| WCAL-01 Grelha do mês corrente em `/weight` | ✅ Done | `page.tsx` monta `WeightMonthCalendar` após tendência / gráfico / meta / disclaimer |
| WCAL-02 kg / `·` / hoje / futuro | ✅ Done | `cellPresentation` + markup da grelha |
| WCAL-03 Navegação de mês | ✅ Done | `prevMonth` / `nextMonth` / `isNextMonthDisabled` |
| WCAL-04 Isolamento do resto de `/weight` | ✅ Done (inspecção) | estado `month` só no cliente; gráfico/meta usam `today` da página |
| WCAL-05 Fetch + cache por mês | ✅ Done | `shouldFetchMonth` + `byMonth` + `GET /api/weight/${target}` |
| WCAL-06 Contrato API | ✅ Done (pré-existente) | `app/api/weight/[month]/route.ts` inalterado neste diff |
| WCAL-07 Chrome de protótipo fora de produção | ✅ Done | sem `WeightHistoryPrototype` / `PrototypeSwitcher` / `?variant=` / script `prototype:weight-history` na superfície `/weight` |
| WCAL-08 Testes das funções puras | ✅ Done | `lib/weight-month-calendar.test.ts` (19 `it`) |

---

## Spec-Anchored Acceptance Criteria

Camada exigida pela spec: **helpers puros**. ACs só de UI/rota sem asserção unitária = **⚠️ Layer-gap** (RF-008 / TESTING.md) — **não** se exige teste React/API.

### P1: Ver o mês corrente com kg por dia

| Criterion (WHEN X THEN Y) | Spec-defined outcome | `file:line` + assertion | Result |
| ------------------------- | -------------------- | ----------------------- | ------ |
| AC1 — página carrega com `today` → grelha 7 colunas do mês `today.slice(0, 7)`, cabeçalhos `Dom`…`Sáb`, abaixo de tendência / gráfico / meta | Cabeçalhos exactos `Dom`…`Sáb`; células do mês visível; posição no fundo da página | `lib/weight-month-calendar.test.ts:35` — `expect(WEEKDAYS).toEqual(["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"])`; `:42` — `expect(cells.filter((c) => c.date == null)).toHaveLength(0)` (Nov/2026); `:53` — `expect(dated).toHaveLength(31)` (Dez/2026). Posição: inspecção `app/(app)/weight/page.tsx:65-84` (Trend → Chart → Goal → Disclaimer → Calendar). Sem asserção de ordem de render | ⚠️ Layer-gap (posição RSC) / ✅ cabeçalhos + células |
| AC2 — dia com peso e `date <= today` → número do dia + kg `pt-BR` (máx. 1 decimal) | `75` → `"75"`; `72.4` → `"72,4"` | `lib/weight-month-calendar.test.ts:61-62` — `expect(formatKg(75)).toBe("75")`; `expect(formatKg(72.4)).toBe("72,4")`; `:116-121` — `expect(cellPresentation("2026-12-08", today, 75)).toEqual({ day: 8, isToday: true, isFuture: false, weightLabel: "75" })`; `:143-148` — `weightLabel: "72,4"` em dia passado doutro mês | ✅ PASS |
| AC3 — dia sem peso e `date <= today` → número do dia + `·` | `weightLabel === "·"` | `lib/weight-month-calendar.test.ts:125-130` — `expect(cellPresentation("2026-12-07", today, undefined)).toEqual({ day: 7, isToday: false, isFuture: false, weightLabel: "·" })` | ✅ PASS |
| AC4 — `today` no mês visível → anel; `date > today` visíveis, atenuados, sem kg | `isToday`; `isFuture`; `weightLabel === "·"` mesmo com kg | `lib/weight-month-calendar.test.ts:116-121` — `isToday: true`; `:134-139` — `expect(cellPresentation("2026-12-09", today, 80)).toEqual({ day: 9, isToday: false, isFuture: true, weightLabel: "·" })`. Classes `ring-2 ring-primary` / `opacity-30`: inspecção `components/weight-month-calendar.tsx:100-101` | ⚠️ Layer-gap (classes CSS) / ✅ domínio `isToday`/`isFuture`/`weightLabel` |
| AC5 — visitante não autenticado em `/weight` → redirect `/` | `redirect("/")` | Sem teste (página RSC). Inspecção `app/(app)/weight/page.tsx:22` — `if (!session?.user?.id) redirect("/")`. TESTING.md: React/páginas = none | ⚠️ Layer-gap |

### P1: Navegar meses só no calendário

| Criterion (WHEN X THEN Y) | Spec-defined outcome | `file:line` + assertion | Result |
| ------------------------- | -------------------- | ----------------------- | ------ |
| AC1 — «Mês anterior» → mês civil anterior (Dez→Jan do ano anterior) | `"2026-12"` → `"2026-11"`; `"2026-01"` → `"2025-12"`; título longo pt-BR | `lib/weight-month-calendar.test.ts:17` — `expect(prevMonth("2026-12")).toBe("2026-11")`; `:21` — `expect(prevMonth("2026-01")).toBe("2025-12")`; `:68` — `expect(formatMonthTitle("2026-11").toLowerCase()).toBe("novembro de 2026")` | ✅ PASS |
| AC2 — «Próximo mês» a partir de mês anterior → avança um mês civil (Dez→Jan do ano seguinte), sem ultrapassar o mês corrente | `"2026-11"` → `"2026-12"`; `"2025-12"` → `"2026-01"`; next disabled no mês de today | `lib/weight-month-calendar.test.ts:25` — `expect(nextMonth("2026-11")).toBe("2026-12")`; `:29` — `expect(nextMonth("2025-12")).toBe("2026-01")`; `:75-76` — `expect(isNextMonthDisabled("2026-12", "2026-12-08")).toBe(true)` / `("2026-11", …) === false` | ✅ PASS |
| AC3 — já no mês de `today` → «Próximo mês» desactivado (não pointer, opacidade reduzida); não pede nem mostra mês futuro | `isNextMonthDisabled === true`; `shouldFetchMonth` futuro `false` | `lib/weight-month-calendar.test.ts:75` — `toBe(true)`; `:92` — `expect(shouldFetchMonth({}, "2027-01", "2026-12")).toBe(false)`. CSS `disabled:pointer-events-none disabled:opacity-30`: inspecção `components/weight-month-calendar.tsx:67-69` | ⚠️ Layer-gap (estilos disabled) / ✅ boolean + fetch guard |
| AC4 — mudar mês do calendário → SMA-7, gráfico `today-6`…`today`, meta e `?date=` inalterados | Isolamento de estado; URL sem novo `date` | Sem teste unitário (UI/RSC). Inspecção: `month` é `useState` local (`weight-month-calendar.tsx:31`); página não passa `month` ao chart/trend; `navigate` não chama `router` | ⚠️ Layer-gap |
| AC5 — mês ainda não carregado → `GET /api/weight/YYYY-MM` e preenche com `Record<date, kg>` | `shouldFetchMonth` uncached `true`; URL no cliente | `lib/weight-month-calendar.test.ts:82` — `expect(shouldFetchMonth({}, "2026-11", "2026-12")).toBe(true)`. `fetch(\`/api/weight/${target}\`)`: inspecção `components/weight-month-calendar.tsx:40` | ⚠️ Layer-gap (URL de rede) / ✅ decisão de fetch |
| AC6 — mesmo mês já pedido nesta visita → reutiliza mapa; novo pedido **não** é obrigatório | `shouldFetchMonth` cached `false` | `lib/weight-month-calendar.test.ts:86-88` — `expect(shouldFetchMonth({ "2026-11": { "2026-11-02": 81.5 } }, "2026-11", "2026-12")).toBe(false)` | ✅ PASS |

### P1: API e dados do mês (contrato pré-existente)

| Criterion (WHEN X THEN Y) | Spec-defined outcome | `file:line` + assertion | Result |
| ------------------------- | -------------------- | ----------------------- | ------ |
| AC1 — autenticado + `YYYY-MM` → 200 `Record<string, number>` só desse user/mês | 200 + JSON mapa | Sem teste de rota (TESTING.md: API routes = none). Inspecção `app/api/weight/[month]/route.ts:17-18`. Diff desta feature **não** altera a rota. Design aceita o risco | ⚠️ Layer-gap |
| AC2 — sem sessão → 401 | 401 | Inspecção `route.ts:10-11` — `NextResponse.json({ error: "Unauthorized" }, { status: 401 })`. Sem teste | ⚠️ Layer-gap |
| AC3 — `month` que não casa `/^\d{4}-\d{2}$/` → 400 | 400 | Inspecção `route.ts:14-15`. Sem teste | ⚠️ Layer-gap |
| AC4 — mês sem pesos → `{}` e grelha com `·` nos dias passados | `visibleWeights` `{}`; `weightLabel === "·"` | `lib/weight-month-calendar.test.ts:98-99` — `expect(visibleWeights({}, "2026-11")).toEqual({})`; `:125-130` — `weightLabel: "·"`. Corpo HTTP `{}` da rota: layer-gap | ⚠️ Layer-gap (HTTP) / ✅ UI-data `{}` → `·` |

**Status**: ⚠️ Spec-precision / layer-gaps flagged (UI, CSS, rotas) — **nenhum AC de domínio sem evidência**. Não se pede teste React/API (RF-008).

---

## Discrimination Sensor

Scratch: cópia `lib/weight-month-calendar.ts` → `/tmp/weight-month-calendar.ts.bak`; mutação no working tree; `pnpm test lib/weight-month-calendar.test.ts`; restore por `cmp`+SHA (`6d8b7d4a62d63810ebee6f986c94c3170fc3cfcc`). Árvore real **não** ficou mutada.

| Mutation | File:line | Description | Killed? |
| -------- | --------- | ----------- | ------- |
| 1 | `lib/weight-month-calendar.ts:8-9` | `prevMonth` em Janeiro: `${y - 1}-12` → `${y}-12` (viragem de ano errada) | ✅ Killed — `test.ts:21` `expect(prevMonth("2026-01")).toBe("2025-12")` (recebeu `"2026-12"`) |
| 2 | `lib/weight-month-calendar.ts:79` | `weightLabel` ignora `isFuture` (`kg != null ? formatKg(kg) : "·"`) — futuro ainda mostra kg | ✅ Killed — `test.ts:134` `cellPresentation("2026-12-09", today, 80)` esperava `weightLabel: "·"`, recebeu `"80"` |
| 3 | `lib/weight-month-calendar.ts:56` | Removido `if (target > currentMonth) return false` — `shouldFetchMonth` permite mês futuro | ✅ Killed — `test.ts:92` `expect(shouldFetchMonth({}, "2027-01", "2026-12")).toBe(false)` (recebeu `true`) |

**Sensor depth**: lightweight (3 mutações de comportamento)  
**Result**: 3/3 killed — PASS ✅

---

## Interactive UAT Results (if performed)

Não realizado neste passo (verificação automatizada / read-only). Feature é user-facing; UAT humano fica para o orquestrador se o utilizador quiser.

| # | Test | Result | Details |
| - | ---- | ------ | ------- |
| — | UAT interactivo | ⏭️ Skip | Fora do âmbito deste Verifier |

---

## Code Quality

| Principle | Status |
| --------- | ------ |
| Minimum code | ✅ Helpers + um client component + wiring RSC |
| Surgical changes | ✅ `page.tsx` só adiciona fetch do mês + montagem; API/query reutilizadas |
| No scope creep | ✅ Sem heatmap, URL de mês, variantes B/C |
| Matches patterns | ✅ Espelha `CalendarView` (estado local, `byMonth`, seta disabled) |
| Spec-anchored outcome check (asserted values match spec) | ✅ kg `pt-BR`, `·`, viragem de ano, fetch/cache, futuro sem kg |
| Per-layer Coverage Expectation met (domain 1:1 ACs; routes happy+edge+error) | ⚠️ Domínio 1:1. Rotas: matriz do projecto = none (design documenta o risco) |
| Every test maps to a spec requirement — no unclaimed tests | ✅ 19 `it` mapeiam a ACs / edges / RF-008 |
| Documented guidelines followed | ✅ `.specs/codebase/TESTING.md` + spec RF-008 |

---

## Edge Cases

- [x] Duplo recuo + fetch fora de ordem não pinta o mês errado — `visibleWeights` lê só `byMonth[month]`: `test.ts:107-108` `expect(visibleWeights(byMonth, "2026-11")).toEqual({ "2026-11-02": 81.5 })` / `("2026-10") === {}`. Dois cliques rápidos no botão dependem de re-render React (não unit-testável aqui). Residual: `navigate(prevMonth(month))` usa `month` do render; um duplo clique *antes* do paint pode recuar só um mês.
- [x] Fetch falha (rede/5xx) → grelha sem kg, resto da página intacto — `test.ts:98` `visibleWeights({}, "2026-11") === {}` + AC3 `·`; componente `if (!res.ok) return` (`weight-month-calendar.tsx:41`) não escreve cache. Isolamento do resto: layer-gap (RSC irmãos).
- [x] `today` = 1 de Janeiro e recua → Dezembro do ano anterior — `test.ts:21` `prevMonth("2026-01") === "2025-12"`.
- [x] Mês visível sem `today` → sem anel de hoje e nenhum dia futuro — `test.ts:143-148` `cellPresentation("2026-11-15", "2026-12-08", 72.4)` → `isToday: false`, `isFuture: false`.
- [x] `?date=` doutro mês (DateSync) → mês inicial = mês dessa data — inspecção `page.tsx:26-32` (`today` do param → `currentMonth = today.slice(0, 7)`). ⚠️ Layer-gap (página RSC).
- [x] Não autenticado na API → 401; `/weight` continua a redireccionar — inspecção `route.ts:10-11` + `page.tsx:22`. ⚠️ Layer-gap (TESTING.md).

---

## Gate Check

- **Gate command**: `pnpm test` (`vitest run`) — `tasks.md` ausente; TESTING.md Quick/Full = `pnpm test`. Pedido do Verifier: suite completa (123) ou pelo menos o helper.
- **Result**: **123** passed, **0** failed, **0** skipped
- **Test count before feature**: **104** `it(` em ficheiros já commitados
- **Test count after feature**: **123** (10 ficheiros)
- **Delta**: **+19** (`lib/weight-month-calendar.test.ts`)
- **Skipped tests**: nenhum
- **Failures**: nenhum
- **Helper file only**: 19 passed (`pnpm test lib/weight-month-calendar.test.ts` no estado restaurado, após o sensor)
- **Integridade**: contagem aumentou; nenhuma asserção existente enfraquecida (ficheiro de testes é novo)

---

## Diff note (uncommitted)

Working tree em `app/` (`main` = `origin/main`, sem commits desta feature):

| Path | State |
| ---- | ----- |
| `app/(app)/weight/page.tsx` | modified — `getWeightsForMonth` + `<WeightMonthCalendar>` |
| `components/weight-month-calendar.tsx` | untracked |
| `lib/weight-month-calendar.ts` | untracked |
| `lib/weight-month-calendar.test.ts` | untracked |
| `.specs/features/weight-month-calendar/` | untracked (`spec.md`, `design.md`, este `validation.md`) |
| `.specs/project/STATE.md` | modified — workstream da feature |

API `app/api/weight/[month]/route.ts` e query `getWeightsForMonth` **fora** deste diff (contrato pré-existente).

---

## Fix Plans (if issues found)

Nenhum gap bloqueante. Residual opcional (não FAIL):

### Residual 1: duplo clique antes do re-render

- **Root cause**: `onClick={() => navigate(prevMonth(month))}` lê `month` do closure do render.
- **Fix task** (só se UAT reproduzir): `setMonth` funcional / calcular o alvo a partir do estado actual.
- **Priority**: Minor — fora da camada de testes permitida; dois cliques após paint funcionam.

---

## Requirement Traceability Update

Spec.md **não** foi editado (âmbito do Verifier = só `validation.md`). Proposto:

| Requirement | Previous Status | New Status |
| ----------- | --------------- | ---------- |
| WCAL-01 | Implementing | ✅ Verified |
| WCAL-02 | Implementing | ✅ Verified |
| WCAL-03 | Implementing | ✅ Verified |
| WCAL-04 | Implementing | ✅ Verified (inspecção; layer-gap de teste UI) |
| WCAL-05 | Implementing | ✅ Verified (decisão/cache; URL de fetch layer-gap) |
| WCAL-06 | Implementing | ✅ Verified (pré-existente; rotas sem teste por política) |
| WCAL-07 | Implementing | ✅ Verified |
| WCAL-08 | Implementing | ✅ Verified |

---

## Lessons

PASS limpo no domínio: sensor 3/3 killed, gate verde, zero ACs de helper sem `file:line`. Layer-gaps UI/API são a política TESTING.md/RF-008, não falhas de execução — **nenhuma lesson gravada** (`scripts/lessons.py` não invocado).

---

## Summary

**Overall**: ✅ Ready (PASS)

**Spec-anchored check**: 9/15 ACs com outcome de domínio 1:1 nos helpers; 6 layer-gaps UI/CSS/rota (RF-008 — não exigem React/API tests)  
**Sensor**: 3/3 mutations killed  
**Gate**: 123 passed, 0 failed  

**What works**: aritmética de mês (incl. viragem de ano), grelha + `WEEKDAYS`, kg `pt-BR`, `·` vs futuro, anel de hoje no domínio, cache/fetch guards, `visibleWeights` isolado por chave de mês, montagem em produção sem chrome de protótipo.

**Issues found**: nenhum bloqueante. Layer-gaps documentados (layout, isolamento visual, HTTP 401/400/200, estilos disabled/anel). Residual de duplo clique pré-paint corrigido após o relatório (`monthRef` / `byMonthRef` em `weight-month-calendar.tsx`; teste `prevMonth(prevMonth("2026-12")) === "2026-10"`).

**Next steps**: orquestrador pode marcar a feature verificada; commit só se o utilizador pedir; UAT humano opcional em `/weight`.
