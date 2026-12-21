# Health days sync — Tasks

## Execution Protocol (MANDATORY -- do not skip)

Implement these tasks with the `tlc-spec-driven` skill: **activate it by name and follow its Execute flow and Critical Rules.** Do not search for skill files by filesystem path.

**Design**: `.specs/features/health-days-sync/design.md`  
**Status**: Complete

---

## Test Coverage Matrix

> Guidelines: `.specs/codebase/TESTING.md`, AD-005, `vitest.config.ts`, CI `pnpm test:coverage`. Sem mock de Turso/React.

| Code Layer | Required Test Type | Coverage Expectation | Location Pattern | Run Command |
| ---------- | ------------------ | -------------------- | ---------------- | ----------- |
| Parse / timezone / origem | unit | Todos os ramos + ACs 400/null/samples/max days | `lib/health-sync.test.ts` | `pnpm test` |
| Hash / bearer extract | unit | vazio, mismatch, match, header inválido | `lib/health-device-token.test.ts` | `pnpm test` |
| Formatação cartão | unit | null vs 0; sono; bpm; aviso Mi Fitness | `lib/health-pulse-format.test.ts` | `pnpm test` |
| Queries DB / RSC / Compose | none | — | — | `pnpm tsc --noEmit` + `pnpm build` |
| Sidecar Kotlin | QA manual | Checklist Xiaomi | `qa-android.md` | dispositivo |

## Parallelism Assessment

| Test Type | Parallel-Safe? | Isolation Model | Evidence |
| --------- | -------------- | --------------- | -------- |
| Unit | Yes | Funções puras, sem DB | `lib/*.test.ts` |

## Gate Check Commands

| Gate Level | When to Use | Command |
| ---------- | ----------- | ------- |
| Quick | Após tarefas com unit | `pnpm test` |
| Full | Após API/schema | `pnpm test` && `pnpm tsc --noEmit` |
| Build | Fim de fase | `pnpm test:coverage` && `pnpm tsc --noEmit` |

---

## Execution Plan

### Phase 1: Specs
T1 (este ficheiro + spec confirmada + AD)

### Phase 2: Fundação API
T2 schema `health_days`+tokens → T3 parse timezone → T4 bearer puros → T5 rota produção

### Phase 3: Superfície
T6 Ajustes → T7 sidecar → T8 cartão PWA → T9 QA Android

```
T1 → T2 → T3 → T4 → T5 → T6 → T7 → T8 → T9
```

T3 e T4 são `[P]` (puros, independentes após T2 tipos).

---

## Task Breakdown

### T1: Fechar spec / design / AD

**What**: Confirmar sidecar + emparelhamento; `tasks.md`; AD-006/007 no STATE; ligar spike.  
**Where**: `.specs/features/health-days-sync/`, `.specs/project/STATE.md`, spikes  
**Depends on**: None  
**Requirement**: HLTH-10  
**Tests**: none  
**Gate**: n/a  

### T2: Schema + 0005/0006

**What**: `health_days` e `health_device_tokens` no git + journal.  
**Where**: `db/schema.ts`, `db/migrations/`  
**Depends on**: T1  
**Requirement**: HLTH-01  
**Tests**: none  
**Gate**: build (`tsc`)  

### T3: Timezone allowlist no parse `[P]`

**What**: Rejeitar timezone ≠ `America/Sao_Paulo`.  
**Where**: `lib/health-sync.ts` + `.test.ts`  
**Depends on**: T2  
**Requirement**: HLTH-02  
**Tests**: unit — timezone inválida 400  
**Gate**: quick  

### T4: Token hash / Bearer extract `[P]`

**What**: Funções puras SHA-256 + parse `Authorization`.  
**Where**: `lib/health-device-token.ts` + `.test.ts`  
**Depends on**: T2  
**Requirement**: HLTH-03  
**Tests**: unit  
**Gate**: quick  

### T5: POST produção cookie ou bearer

**What**: Sem 404 development; resolver user; middleware `api/health`.  
**Where**: `app/api/health/sync/route.ts`, `middleware.ts`, queries tokens  
**Depends on**: T3, T4  
**Requirement**: HLTH-01, HLTH-04  
**Tests**: unit do resolve header (puro)  
**Gate**: full  

### T6: Ajustes emitir/revogar

**What**: Server action + UI “Ligar pulseira”; plaintext uma vez.  
**Where**: `app/actions/health-device.ts`, `components/pair-band-card.tsx`, settings  
**Depends on**: T5  
**Requirement**: HLTH-03  
**Tests**: none (UI)  
**Gate**: full  

### T7: Sidecar HTTPS + 3 dias + bearer

**What**: URL prod, 3 datas civis, EncryptedSharedPreferences, IO.  
**Where**: `Dieta/health-connect-dump/`  
**Depends on**: T5  
**Requirement**: HLTH-05, HLTH-06  
**Tests**: none / QA  
**Gate**: n/a  

### T8: Cartão home + day

**What**: `HealthPulseCard` + format + empty + sessões sem entries; P2 aviso.  
**Where**: `lib/health-pulse-format.ts`, `components/health-pulse-card.tsx`, home, day  
**Depends on**: T2  
**Requirement**: HLTH-07, HLTH-08, HLTH-09  
**Tests**: unit format  
**Gate**: quick  

### T9: QA checklist + CI local

**What**: `qa-android.md`; `pnpm test:coverage` + tsc.  
**Where**: `.specs/features/health-days-sync/qa-android.md`  
**Depends on**: T6, T7, T8  
**Requirement**: HLTH-10  
**Tests**: coverage gate  
**Gate**: build  

---

## Diagram-definition cross-check

| Task | Depends on | In diagram |
| ---- | ---------- | ---------- |
| T1 | None | yes |
| T2 | T1 | yes |
| T3 | T2 | yes `[P]` |
| T4 | T2 | yes `[P]` |
| T5 | T3, T4 | yes |
| T6 | T5 | yes |
| T7 | T5 | yes |
| T8 | T2 | yes (após T2; paralelo a T5–T7 na prática após T2) |
| T9 | T6, T7, T8 | yes |

## Test co-location

| Task | Layer | Tests field |
| ---- | ----- | ----------- |
| T1 | docs | none |
| T2 | schema | none |
| T3 | parse | unit `health-sync.test.ts` |
| T4 | token | unit `health-device-token.test.ts` |
| T5 | route | unit header extract |
| T6 | RSC/action | none |
| T7 | Kotlin | QA |
| T8 | format | unit `health-pulse-format.test.ts` |
| T9 | QA | coverage |
