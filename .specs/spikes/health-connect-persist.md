# Spike: persistir Health Connect no Turso (sync diário)

**Status:** Spike medido; implementação P1 em `.specs/features/health-days-sync/` (sidecar + Turso prod)  
**Parent:** `.specs/spikes/health-connect.md` (HC-3) · [#30](https://github.com/rafaelweiblen/dtracker/issues/30)  
**Created:** 2026-12-20  
**Device:** Xiaomi 15T (HyperOS 3 / Android 16) + Mi Band 9 / Mi Fitness (`com.xiaomi.wearable`)  
**Constraint:** dtracker é PWA; Health Connect é só on-device. **Cron Vercel não lê o HC.**

Este spike responde a duas perguntas: **o que gravar na Turso** e **como actualizar todos os dias**. Não implementa schema de produção, UI, Play Store nem iOS.

---

## Porquê um spike novo

HC-1/HC-2 em `health-connect.md` provaram leitura on-device. HC-3 ficou aberto com a hipótese de mapear sessões para `createEntry({ type: "exercise" })`.

Isso não chega:

- O dump completo (20 Dez) traz sono, FC, passos e kcal — tipos que **não cabem** em `entries` (`exercise | water`).
- `createEntry` é **server action** (`app/app/actions/entries.ts`), não REST. Uma app Kotlin **não** a pode chamar.
- `entries` não tem origem nem id do HC → sem idempotência, duplica o 💪 manual.
- “Actualizar diariamente” não é um job na Vercel: o dado vive no telemóvel.

```
Mi Band 9 → Mi Fitness → Health Connect (on-device)
                              ↓
                    app Android (SDK Jetpack)
                              ↓
                    POST /api/health/sync  (sessão Auth.js)
                              ↓
                    Turso: health_days (agregado por dia)
```

---

## Restrições (já medidas)

| Restrição | Evidência |
| --------- | --------- |
| PWA / browser não lê HC | Spike pai; SDK Android only |
| Sem `POST` de escrita hoje | APIs existentes (`/api/weight/*`, `/api/calendar/*`) são **GET** + cookie Auth.js |
| Sessão JWT, não token de dispositivo | `auth.config.ts`: `session: { strategy: "jwt" }` |
| `entries` sem `source` / unique `(user, date, type)` | `db/schema.ts` — índice `idx_entries_user_date` não-único |
| `weights` unique `(userId, date)` | Não usar: Mi Fitness **não** escreve peso |
| Origens no mesmo HC | Mi Fitness, Google Fit, telefone, Fitbit — **não somar** |
| HyperOS mata background | Spike pai: Mi Fitness só escreve no HC com a app aberta; mesma classe de risco para a nossa app |

Dump de referência: `Dieta/health-connect-dump/` (20 Dez 2026 00:00, 30 dias, `America/Sao_Paulo`). Protótipo throwaway em `Dieta/health-connect-prototype/` (fora do git `app/`).

---

## P-1 — Contrato de dados (papel) — **feito**

Fonte: só `dataOrigin` `com.xiaomi.wearable`. Zona: `America/Sao_Paulo` (mesmo critério de AD-001: data local, nunca UTC do servidor).

### Importamos / não importamos

| Tipo HC | Importar? | Destino | Forma |
| ------- | --------- | ------- | ----- |
| `StepsRecord` | **sim** | `health_days.steps` | soma dos buckets do dia |
| `ActiveCaloriesBurnedRecord` | **sim** | `health_days.active_kcal` | soma do dia |
| `SleepSessionRecord` | **sim** | colunas de sono | noites + sestas (ver regra abaixo) |
| `HeartRateRecord` | **sim** | `hr_min_bpm` / `hr_max_bpm` | min–máx do dia; **nunca** as amostras |
| `ExerciseSessionRecord` | **sim** | JSON compacto na mesma row | sessões do dia; **não** cria `entries` |
| `WeightRecord` | **não** | — | dump: 0 records Mi Fitness (87,7 kg veio do Google Fit) |
| Distância / cadência | **não** | — | 1 record cada; ruído |
| SpO₂, HRV, FC em repouso, temperatura da pele | **não** | — | 0 records Mi Fitness |
| Google Fit / telefone / Fitbit | **não** | — | duplicam passos/treinos |
| Amostras brutas de FC | **não** | — | 9172 amostras em 2 dias; inútil no Turso |

Evidência no dump (Mi Fitness):

- Passos: 10–19 Dez (série diária completa depois da paginação).
- Sono: 12 sessões, 11–19 Dez; estágios light/deep/awake; **sem REM**; 3 sestas `unknown`.
- FC: 9172 amostras **só** 10–11 Dez (densa nos treinos). Dias 12–19: `NULL`.
- Exercício: 4 sessões (10–11 Dez): running=56, other=0, biking_stationary=9.
- Kcal activas: 10–19 Dez (~284–1015 kcal/dia).

### Não meter isto em `entries`

O 💪 do dtracker é hábito **manual** (streaks, calendário). Auto-inserir `exercise` a partir do HC:

1. inflaciona streaks sem o tap do utilizador;
2. duplica quando o utilizador também carrega 💪;
3. não tem sítio para sono / passos / FC.

**Decisão P-1:** tabela nova `health_days`. Ligação futura “criar 💪 a partir desta sessão” fica **fora** deste spike.

### Atribuição de sono ao `date`

- **Noite:** sessão cujo fim (acordar) cai no dia local D → row `date = D`. Estágios light/deep/awake somados nessa row.
- **Sesta:** sessão curta com estágio `unknown` no mesmo dia → `sleep_nap_minutes` separado, **não** misturar com a noite.
- Se houver duas noites no mesmo `date` (raro): somar e guardar os `recordId` todos.

### Esboço Drizzle (não migrar neste spike)

```ts
export const healthDays = sqliteTable(
  "health_days",
  {
    id: text("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    date: text("date").notNull(), // YYYY-MM-DD local
    source: text("source").notNull(), // "com.xiaomi.wearable"
    steps: integer("steps"),
    activeKcal: real("active_kcal"),
    hrMinBpm: integer("hr_min_bpm"),
    hrMaxBpm: integer("hr_max_bpm"),
    sleepMinutes: integer("sleep_minutes"),
    sleepLightMinutes: integer("sleep_light_minutes"),
    sleepDeepMinutes: integer("sleep_deep_minutes"),
    sleepAwakeMinutes: integer("sleep_awake_minutes"),
    sleepNapMinutes: integer("sleep_nap_minutes"),
    // [{ recordId, start, end, minutes, exerciseType }]
    sessionsJson: text("sessions_json").notNull().default("[]"),
    // ids HC usados neste agregado (idempotência / debug)
    recordIdsJson: text("record_ids_json").notNull().default("[]"),
    syncedAt: integer("synced_at", { mode: "timestamp" }).notNull(),
  },
  (t) => [
    uniqueIndex("uq_health_days_user_date_source").on(
      t.userId,
      t.date,
      t.source,
    ),
  ],
);
```

Upsert: `ON CONFLICT (user_id, date, source) DO UPDATE`. Segundo POST com o mesmo dia **substitui** o agregado (o HC é a fonte; o telemóvel re-lê a janela).

Métricas ausentes no HC naquele dia → `NULL`, não `0` (FC 12–19 Dez no dump).

### Esboço do endpoint (ainda não existe)

`POST /api/health/sync`

- Auth: cookie Auth.js (`auth()`), igual às rotas GET actuais. 401 se não houver `session.user.id`.
- Body (agregado **já feito no telemóvel**; o servidor não recebe samples de FC):

```json
{
  "timezone": "America/Sao_Paulo",
  "days": [
    {
      "date": "2026-12-11",
      "source": "com.xiaomi.wearable",
      "steps": 2371,
      "activeKcal": 783,
      "hrMinBpm": 62,
      "hrMaxBpm": 140,
      "sleepMinutes": 509,
      "sleepLightMinutes": 429,
      "sleepDeepMinutes": 121,
      "sleepAwakeMinutes": 1,
      "sleepNapMinutes": 36,
      "sessions": [
        {
          "recordId": "…",
          "start": "2026-12-11T21:11:00-03:00",
          "end": "2026-12-11T21:45:00-03:00",
          "minutes": 33.9,
          "exerciseType": 9
        }
      ],
      "recordIds": ["…"]
    }
  ]
}
```

Regras no servidor: `source` tem de ser `com.xiaomi.wearable`; `date` `YYYY-MM-DD`; rejeitar payloads com arrays de samples; limite razoável de `days` (ex. 7). `userId` **só** da sessão, nunca do body.

**Done when (P-1):** tabela importamos/não + esboço — **este doc**.

---

## P-2 — Auth + POST (throwaway) — **feito** (local)

Provar que o cliente autentica e grava **um** dia no SQLite local (`file:./local.db`), **sem** UI dtracker. Produção **não** foi migrada.

### O que existe agora

- Tabela `health_days` + migração `db/migrations/0005_health_days.sql` (aplicada só em `local.db`).
- `POST /api/health/sync` em `app/app/api/health/sync/route.ts`: só `NODE_ENV === "development"` (404 em produção); `auth()`; parse em `lib/health-sync.ts` (rejeita origem ≠ Xiaomi e keys `samples`/`deltas`).
- Middleware exclui `api/health` (senão o nativo recebia redirect HTML em vez de 401).
- HC Dump (caminho **A**): botão **Sincronizar ontem** agrega 1 dia Mi Fitness e POST para `http://127.0.0.1:3750` (`adb reverse`). WebView de login Google opcional; cookies copiados se existirem. `HttpURLConnection`, não OkHttp.

### Resultado (2026-12-20)

Dois `POST` com `AUTH_BYPASS` (sessão fake de desenvolvimento):

| # | HTTP | `days[0].id` | efeito |
| - | ---- | ------------ | ------ |
| 1 | 200 | `1edc2d00-4750-4abb-81ef-0b42f99e28b9` | insert `2026-12-11` steps 2371 kcal 783 |
| 2 | 200 | **o mesmo id** | upsert kcal → 800; **1 row** na tabela |

Rejeições: `samples` → 400 `Raw samples are not allowed`; origem Google Fit → 400 `Invalid source`.

APK no Xiaomi 15T: **Sincronizar ontem** (20 Dez ~01:09) → `POST /api/health/sync` 200. Row `2026-12-19` Mi Fitness: passos 5133, kcal 694.4, sono 624 min, sem FC nem sessões (bate com o dump). A WebView «login Google» era a PWA local sem `signIn`; AUTH_BYPASS chega.

### Cookie Google

**Não medida.** Em local o bypass autentica **sem** cookie. A WebView está no APK para quando o bypass estiver off. Token de dispositivo e caminho **B** (Capacitor) ficam para depois — o POST + upsert já estão provados.

**Done when:** POST autenticado cria/actualiza um dia; segundo POST idempotente — **sim (AUTH_BYPASS + local.db)**.

---

## P-3 — Trigger diário — instrumentado (manhãs em aberto)

“Actualizar diariamente” **não** é cron Vercel. O job corre **no telemóvel**.

| # | Mecanismo | Estado (20 Dez) |
| - | --------- | ---------------- |
| 1 | Sync **ao abrir** a app | No APK (`LaunchedEffect`). Idempotente com P-2. |
| 2 | `READ_HEALTH_DATA_IN_BACKGROUND` + WorkManager ~**23:00** | Recalendado 20 Dez (UPDATE). 23h reduz Doze vs 08:00; não garante HyperOS. |
| 3 | Notificação | Worker notifica sucesso ou “abre a app”. Canal `hc-sync`. |

Smoke (20 Dez 01:21, app em segundo plano): notificação **HC Dump sync smoke**, HTTP 200, upsert `2026-12-19` id `1613a988-…`. Log `files/p3-worker.log`.

**Manhã 1 (20 Dez ~08:11):** WorkManager **correu** (HyperOS não matou; bateria ainda em *Otimizado*). Falhou o Health Connect: `SecurityException` a ler `StepsRecord` *from other applications* — falta `READ_HEALTH_DATA_IN_BACKGROUND` (o pedido vinha misturado com as leituras e o Google exige-o **à parte**, depois das permissões de tipo). Auto-ao-abrir às 08:41: `falhou: null` (mensagem vazia do `HealthConnectException`). Notificação #3 funcionou (“abre a app”).

HyperOS: escolher **Sem restrições**, não só “segundo plano + Otimizado”.

Ordem de confiança **provisória:** **3 funciona**; **2 dispara às 08:00 neste telemóvel**; bloqueio = permissão HC background, não kill da bateria.

Validação 20 Dez **10:50** (não esperámos por amanhã): `validacao1050 HTTP 200` (e smoke 10:43 também 200) após pedir background à parte. Upsert `2026-12-19`. Background HC **concedido** e WorkManager dispara à hora marcada neste telemóvel.

Decisão 20 Dez: job diário às **23:00**, janela móvel **agora − 24h → agora**. Row `date` = data local do fim da janela. Às 23:00 de 20 Dez: 19 Dez 23:00 → 20 Dez 23:00.

**Done when:** 1–2 noites com `daily23h HTTP 200` sem abrir a app.

---

## P-4 — Janela e atraso Mi Fitness — aberto

Pergunta: o HC de **hoje** está completo de manhã, ou só depois de abrir o Mi Fitness?

Medir (mesmo telemóvel):

1. Sem abrir Mi Fitness, dump/sync às ~08:00 — `steps` / sono da noite anterior presentes?
2. Abrir Mi Fitness, esperar 1–2 min, repetir.
3. Comparar D-1 vs D (incompleto é normal).

**Regra provisória (a confirmar):** cada corrida sincroniza os **últimos 3 dias locais**, não só D-1. Cobre atraso de escrita e worker que correu cedo demais. Upsert P-1 torna o re-sync barato.

**Done when:** N (3?) justificado com pelo menos um atraso real observado, ou “D-1 basta neste dispositivo”.

---

## Riscos

| Risco | Mitigação |
| ----- | --------- |
| Cron Vercel / API na nuvem “buscar o HC” | Impossível; o spike trata isto como facto |
| Meter sono/passos em `entries` | Tabela `health_days`; 💪 continua manual |
| Duplicar Google Fit + Xiaomi | Filtro `com.xiaomi.wearable` no telemóvel **e** no servidor |
| Gravar 9k samples de FC | Contrato: só min–máx; rejeitar body com samples |
| Cookie JWT inacessível ao OkHttp | WebView+CookieManager no dump; local usa AUTH_BYPASS; token/B se OAuth falhar |
| HyperOS mata WorkManager | P-3; baseline = sync ao abrir + notificação |
| Mi Fitness não escreve até abrir a app | P-4; janela de 3 dias; documentar “abrir Mi Fitness” |
| `AUTH_BYPASS` em produção | Throwaway P-2 só local; produção exige `auth()` real |
| Play health declaration | Fora deste spike (sideload pessoal) |

---

## Fora deste spike

- Migração Drizzle na Turso de produção / UI no dtracker
- Play Console, privacy policy de publicação, iOS/HealthKit
- Importar Google Fit, Fitbit, peso, samples de FC
- Auto-criar `entries` de exercício
- Commitar `health-connect-dump` / protótipo para o git `app/`
- Gadgetbridge, CSV Xiaomi, Google Fit REST

---

## Critérios de aceite

- [x] Fluxo telefone → API → Turso escrito, com o porquê de o cron Vercel não servir
- [x] Contrato de persistência (agregado diário, origem Xiaomi, idempotência) — **P-1**
- [x] Auth A com POST real (AUTH_BYPASS + local.db; idempotente). Cookie Google ainda não medida — **P-2**
- [ ] Decisão de sync diário baseada no HyperOS — **P-3** (hora marcada + POST validados às 10:50; 08:00 overnight ainda em aberto)
- [ ] Janela N dias justificada — **P-4**
- [x] HC-3 no spike pai aponta para este doc

---

## Fontes

- `.specs/spikes/health-connect.md` — HC-1/HC-2, dump on-device
- `Dieta/health-connect-dump/DADOS.md` — inventário 20 Dez 2026
- `db/schema.ts` — `entries` / `weights` actuais
- `auth.ts` / `auth.config.ts` — JWT + Google
- [Health Connect background reads](https://developer.android.com/health-and-fitness/health-connect/guidelines/background-reads)
- [WorkManager](https://developer.android.com/develop/background-work/background-tasks/persistent/getting-started)
