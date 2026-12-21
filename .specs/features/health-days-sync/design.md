# Health days sync — Design

**Spec**: `.specs/features/health-days-sync/spec.md`  
**Status**: Approved  
**Date**: 2026-12-20

---

## Architecture Overview

P1 = **sidecar Kotlin já medido** + API Next em produção + cartão na PWA. Capacitor (um ícone) fica P2.

```mermaid
flowchart LR
  Band[Mi Band 9] --> MiFit[Mi Fitness]
  MiFit --> HC[Health Connect]
  HC --> Sidecar[HC Dump / sidecar]
  Sidecar -->|"POST /api/health/sync Bearer ou cookie"| API[Next.js]
  API --> Parse[parseHealthSyncPayload]
  Parse --> Upsert[upsertHealthDays]
  Upsert --> Turso[(health_days)]
  PWA[Home / Day RSC] --> Turso
```

**Auth:** (1) sessão Auth.js via cookie, ou (2) bearer emitido em `/settings` (hash na Turso). `userId` nunca vem no JSON.

**Datas:** sidecar agrega por dia civil `America/Sao_Paulo` (AD-001). Servidor não converte timezone — só valida o campo.

## Approach (escolhida)

| Opção | Prós | Contras |
| ----- | ---- | ------- |
| **A. Sidecar + POST (P1)** | Spike feito; WorkManager e HC já no APK | Dois ícones |
| B. Capacitor + plugin HC | Um ícone | Plugin oficial não lê sessões no Android; trabalho novo |
| C. Só sync ao abrir a PWA | Sem APK | **Impossível** — browser não lê HC |

## Code Reuse

| Peça | Location | Uso |
| ---- | -------- | --- |
| Parse | `lib/health-sync.ts` + `.test.ts` | Completar ramos; max 7; timezone |
| Upsert | `db/queries/health-days.ts` | Produção |
| Schema + `0005` | `db/schema.ts`, `db/migrations/` | Commit + `db:migrate:prod` |
| Rota | `app/api/health/sync/route.ts` | Tirar 404 de development; aceitar bearer |
| Sidecar | `Dieta/health-connect-dump/` (fora do git `app/`) | URL prod, IO dispatcher (já), 3 dias, token |
| UI | `IconBubble`, cartão KPI (`weight-card`, `streak-bar`) | Cartão pulseira no mesmo DS |
| Settings | `app/(app)/settings/page.tsx` | Bloco “Pulseira” |

### Integration Points

| System | Method |
| ------ | ------ |
| Turso | Drizzle `health_days`; CI já corre `pnpm db:migrate:prod` no push `main` |
| Auth.js | `auth()` na rota; bearer paralelo |
| Middleware | Matcher **não** deve redireccionar `/api/health` para HTML (hoje exclui só em working tree local — confirmar no commit) |
| DateSync | Home/day já recebem `today`; query `getHealthDay(userId, date)` |

## Components

### `parseHealthSyncPayload` / `HealthSyncError`

Já existem. Completar: timezone allowlist `America/Sao_Paulo`; testes dos ACs 400.

### `verifyHealthDeviceToken(token: string): userId | null`

- **Location:** `lib/health-device-token.ts` (puro: hash compare) + query DB no caller
- **Tests:** hash/compare; token vazio

### `POST /api/health/sync`

- Resolver user: cookie `auth()` senão `Authorization: Bearer`
- Sem 404 em production
- Rate: P1 sem rate limit extra (N/A uso pessoal)

### `health_device_tokens` (schema)

```
id, userId, tokenHash, createdAt, revokedAt null
```

Emitir: `crypto.randomBytes` → mostrar plaintext **uma vez** → guardar hash SHA-256.

### `getHealthDay(userId, date)` / `getHealthDayForDates`

Query SELECT; páginas RSC.

### `HealthPulseCard`

- **Location:** `components/health-pulse-card.tsx`
- Props: row | null, `today` label
- Formatação pura em `lib/health-pulse-format.ts` (passos, min de sono → `7 h 24 min`, bpm)

### Sidecar (`health-connect-dump`)

- `DEFAULT_SYNC_BASE_URL` → production HTTPS (build flavor `debug` pode continuar 3750)
- EncryptedSharedPreferences para bearer
- Agregar 3 datas locais (funções Kotlin; smoke manual)
- Manter `withContext(Dispatchers.IO)`
- Worker 23:00 inalterado na hora

## Data Models

`health_days` — spike P-1 (já no working tree, **não** em `origin/main`).

Resposta GET não existe: as páginas usam query directa RSC (padrão `getEntriesForDate`). Sem `GET /api/health` no P1.

## Test strategy (qualidade)

Alinhado a AD-005 e `.specs/codebase/TESTING.md`: **funções puras**, sem mock de Turso/React.

| Camada | Como |
| ------ | ---- |
| Parse / token hash | Vitest co-localizado, 1:1 ACs |
| Formatação cartão | Vitest |
| Rota HTTP | extract `resolveHealthSyncUser` + `handleHealthSyncBody` puros se possível; senão só parse |
| Upsert | sem teste DB (repo actual não testa queries) |
| UI React | none |
| Kotlin | checklist QA no Xiaomi; sem CI Gradle neste repo |

**Cobertura:** CI já corre `pnpm test:coverage`. P1 acrescenta testes, sem threshold global novo (TESTING.md: enforcement none). Objectivo local: todos os ramos de `parseHealthSyncPayload` e verify token.

## Risks & Concerns

| Concern | Mitigation |
| ------- | ---------- |
| Commitar `0005` migra prod no próximo push | Tarefa explícita: migrate consciente; spec avisa |
| Bearer em logs | Não logar token; notificação só HTTP code |
| Middleware redirecciona API para `/` | Excluir `api/health` no matcher (já rascunhado) |
| WebView Google morto | Emparelhamento P1 |
| HyperOS mata worker | Sync ao abrir + notificação (spike) |
| Mi Fitness atraso | 3 dias + P2 copy |
| `AUTH_BYPASS` vazar | Rota produção usa só `auth()` / bearer; bypass continua gated |

## Conformidade AD

- **AD-001:** `date` civil no payload e nas páginas via `?date=`
- **AD-005:** parse, token, format extraídos e testados
- Não supersede.

## Fora do git `app/`

O APK vive em `Dieta/health-connect-dump/`. Tarefas Kotlin descrevem esse path; commits do dtracker não incluem o dump a menos que se copie um `docs/qa-android.md` para `.specs/`.
