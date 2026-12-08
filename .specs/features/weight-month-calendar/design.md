# Calendário mensal de peso — Design

**Spec**: `.specs/features/weight-month-calendar/spec.md`  
**Status**: Approved  
**Date**: 2026-12-08

---

## Architecture Overview

A página `/weight` continua a ser um Server Component: busca a série de 90 dias, a meta e os pesos do **mês de `today`**. A grelha mensal é um Client Component com estado local de mês, igual ao `CalendarView` — as setas não escrevem `searchParams` (AD-001 intacto).

```mermaid
graph TD
  Page["weight/page.tsx RSC"] --> Trend[WeightTrendStatusCard]
  Page --> Chart[WeightSevenDayChart today]
  Page --> Goal[WeightGoalForm]
  Page --> Cal["WeightMonthCalendar"]
  Page -->|"getWeightsForMonth(today mês)"| Cal
  Cal -->|"GET /api/weight/YYYY-MM"| API
  API --> Q[getWeightsForMonth]
```

## Code Reuse Analysis

| Component | Location | How to Use |
| --------- | -------- | ---------- |
| Navegação de mês | `components/calendar-view.tsx` | Copiar cabeçalho (setas + título + `disabled` no mês corrente); não partilhar componente — o calendário de entradas tem grelha e captions diferentes |
| Query + API | `db/queries/weights.ts`, `app/api/weight/[month]/route.ts` | Reutilizar sem alteração |
| `today` / DateSync | `weight/page.tsx`, AD-001 | Mês inicial = `today.slice(0, 7)`; calendário não chama `router.replace` |
| Grelha visual | variante A do protótipo | Número do dia + kg / `·`; sem switcher |
| Testes puros | `lib/weight-seven-day-chart.test.ts` | Mesmo padrão Vitest co-localizado |

### Integration Points

| System | Integration Method |
| ------ | ------------------ |
| Turso `weights` | `getWeightsForMonth` (LIKE `YYYY-MM%`) — sem migração |
| Auth | Página redirecciona; API devolve 401 — já existente |
| DateSync | `?date=` só para `today`; mês do calendário é React state |

## Components

### `lib/weight-month-calendar.ts`

- **Purpose**: Aritmética de mês, células da grelha, rótulo de kg e regras de fetch/cache — testável sem React.
- **Interfaces**:
  - `prevMonth(ym: string): string`
  - `nextMonth(ym: string): string`
  - `formatMonthTitle(ym: string): string`
  - `formatKg(kg: number): string`
  - `monthCells(month: string): { key: string; date: string \| null }[]`
  - `isNextMonthDisabled(month: string, today: string): boolean`
  - `shouldFetchMonth(byMonth, target, currentMonth): boolean`
  - `visibleWeights(byMonth, month): Record<string, number>`
  - `cellPresentation(date, today, kg): { day, isToday, isFuture, weightLabel }`
- **Dependencies**: nenhuma
- **Reuses**: mesma aritmética que `CalendarView` (funções privadas lá; aqui extraídas para teste)

### `WeightMonthCalendar`

- **Purpose**: Cabeçalho de mês + grelha de kg; navega e faz fetch.
- **Location**: `components/weight-month-calendar.tsx`
- **Interfaces**:
  - props: `{ month: string; today: string; weights: Record<string, number> }`
- **Dependencies**: `fetch('/api/weight/${target}')`, lucide chevrons, helpers do lib
- **Reuses**: markup da variante A + nav do `CalendarView`

### `weight/page.tsx`

- **Purpose**: Sempre monta o calendário (já não é `NODE_ENV !== "production"`); passa mês/today/pesos iniciais.
- **Changes**: remover `variant`, `showPrototype`, `WeightHistoryPrototype`; `pb-20`; `getWeightsForMonth` incondicional.

## Data Models

Sem schema novo. Cliente:

```typescript
type MonthWeights = Record<string /* YYYY-MM-DD */, number>;
type ByMonth = Record<string /* YYYY-MM */, MonthWeights>;
```

API: `GET /api/weight/YYYY-MM` → `MonthWeights` | 401 | 400.

## Error Handling Strategy

| Error Scenario | Handling | User Impact |
| -------------- | -------- | ----------- |
| Fetch rede / 5xx | Não grava em `byMonth`; `visibleWeights` → `{}` | Grelha com `·`; resto da página intacto |
| 401 | Igual; sessão provavelmente caducou | Grelha vazia; outras secções já carregadas |
| Mês futuro (chamada defensiva) | `shouldFetchMonth` false; não navega além do mês de `today` | Seta seguinte desactivada |
| Resposta fora de ordem | Escreve só `byMonth[target]`; UI lê `byMonth[month]` | Mês visível correcto |

## Risks & Concerns

| Concern | Location | Impact | Mitigation |
| ------- | -------- | ------ | ---------- |
| `prevMonth`/`nextMonth` duplicados em `calendar-view.tsx` | `calendar-view.tsx:8-20` | Drift se um lado mudar | Aceite nesta fatia — não refactorar o calendário de entradas (fora de scope). Helpers de peso vivem em `lib/`. |
| API de peso sem testes de rota | `app/api/weight/[month]/route.ts` | 401/400 regressam sem CI | Matriz do projecto: rotas não têm testes; contrato já em produção. Só helpers puros. |
| Fetch cliente sem SWR | `calendar-view.tsx` mesmo padrão | Duplo fetch em clique rápido | Cache `byMonth`; segundo clique no mesmo mês não pede. |
| Protótipo leftover | `weight-history-prototype.tsx`, `prototype-switcher.tsx` | Chrome `PROTOTYPE` em prod se esquecer | Apagar ficheiros + script `prototype:weight-history`. |

## Tech Decisions

| Decision | Choice | Rationale |
| -------- | ------ | --------- |
| Não extrair `MonthNav` partilhado | Duplicar markup curto | Um componente partilhado acoplava calendário de entradas a peso |
| Estado local vs URL | Local | Spec: navegação só no calendário; AD-001 usa URL só para `today` |
| Sem commit nesta execução | Código + spec/design; git quando o utilizador pedir | User rule de commits |

**Project-level:** nenhum AD novo. Conforme AD-001 (`today` via `?date=`).
