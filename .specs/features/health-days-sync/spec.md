# Feature: Health days — sync da pulseira no dtracker

**Status:** Confirmed (P1 sidecar + emparelhamento, 2026-12-20)  
**Complexity:** Complex  
**Created:** 2026-12-20  
**Parent spike:** `.specs/spikes/health-connect-persist.md` · [#30](https://github.com/rafaelweiblen/dtracker/issues/30)  
**Surface:** sidecar Android (sideload) + PWA `/home`, `/day/[date]`, `/settings`  
**Não é:** cron Vercel, leitura HC no browser, auto-💪

---

## Problem Statement

A Mi Band 9 já escreve no Health Connect (passos, kcal, sono, FC, sessões). O dtracker é PWA e **não consegue ler** esses dados. O spike provou POST + upsert em `local.db` e WorkManager no HyperOS. Falta o produto: gravar na Turso de produção, autenticar o telemóvel sem `AUTH_BYPASS`, mostrar o dia na UI, e um hábito diário que não dependa do Mac.

## Goals

- [ ] Um sidecar Android, com sessão do dono, grava agregados Mi Fitness em `health_days` na Turso de produção
- [ ] Na home e no dia, o utilizador vê passos, kcal, sono e FC min–máx **sem** misturar com 💪 / água / peso manuais
- [ ] Sync diário ~23:00 no telemóvel + ao abrir o sidecar; falha visível (notificação); 💪 e peso continuam manuais
- [ ] Testes Vitest 1:1 com os ACs de parse/auth/janela; CI `pnpm test:coverage` + `tsc` + `build` verdes; QA no Xiaomi 15T documentado

## Out of Scope

| Feature | Reason |
| ------- | ------ |
| Auto-criar `entries` de exercício | Inflaciona streak; duplica 💪 manual (P-1) |
| Peso a partir do HC | Mi Fitness não escreve `WeightRecord` |
| Google Fit / Fitbit / telefone somados | Duplicam passos |
| Samples brutos de FC | 9k+ pontos; contrato = min–máx |
| Cron Vercel a “buscar o HC” | Impossível — dado só on-device |
| Capacitor / um único APK | P2; P1 reutiliza o sidecar Kotlin já medido |
| iOS / HealthKit | Telemóvel do dono é Android |
| Play Store / health apps declaration | Sideload pessoal |
| `AUTH_BYPASS` em produção | Só desenvolvimento |
| CSV Xiaomi, Gadgetbridge | Caminho B do spike pai |

---

## Assumptions & Open Questions

| Assumption / decision | Chosen default | Rationale | Confirmed? |
| --------------------- | -------------- | --------- | ---------- |
| Shell | Sidecar Kotlin (HC Dump evoluído), APK sideload | Spike opção 1; HC + WorkManager já no telemóvel | y |
| Auth do telemóvel | Cookie de sessão **ou** bearer de emparelhamento gerado em Ajustes | WebView Google ficou em branco neste HyperOS; bypass não vai a prod | y |
| URL de POST | `https://dtracker-six.vercel.app/api/health/sync` | Sem `127.0.0.1` / `adb reverse` | y |
| Origem | Só `com.xiaomi.wearable` | Spike P-1 | y |
| Janela | Últimas **3 datas locais** + métricas na janela móvel 24h agregadas **por `date` civil** | Cobre atraso Mi Fitness (P-4) sem esperar medição | y |
| Hora do worker | ~23:00 local `America/Sao_Paulo` | Doze menor que 08:00; já calendado | y |
| UI | Cartão na home (hoje) e no `/day/[date]`; **sem** 5.ª tab | Mesma IA; DS dark crimson | y |
| 💪 / água / peso | Inalterados | Hábito manual | y |
| Ausente no HC | `null`, nunca `0` | FC 12–19 Dez no dump | y |
| Zona | `America/Sao_Paulo`; `date` = dia local (AD-001) | Igual ao resto da app | y |

**Open questions:** as linhas com Confirmed? = n usam o default até correcção.

---

## Implicit-requirement dimensions

| Dimension | Requirement or N/A |
| --------- | ------------------- |
| Input validation | `parseHealthSyncPayload`: max 7 dias, `YYYY-MM-DD`, source Xiaomi, rejeitar `samples`/`deltas` |
| Failure | POST 401/400/404; worker notifica e faz retry WorkManager; UI mostra “sem dados” se row ausente |
| Idempotency | `ON CONFLICT (userId, date, source) DO UPDATE`; segundo POST substitui o agregado |
| Auth | Cookie Auth.js **ou** bearer de dispositivo do dono; `userId` só da sessão/token, nunca do body |
| Concurrency | Dois POSTs do mesmo dia: último write ganha; unique index impede duplicar rows |
| Data lifecycle | Apagar conta / user cascade (FK); sem TTL; token revogável em Ajustes |
| Observability | Worker: log + notificação com HTTP code; servidor: sem PII nos logs |
| External failure | HC `SecurityException` → notificação “abre a app”; rede → retry; Mi Fitness vazio → `null`s |
| State transitions | Token: emitido → activo → revogado; sync: ok / falhou (não há estado intermédio na UI) |

---

## User Stories

### P1: Gravar o dia na Turso ⭐ MVP

**User Story**: Como dono autenticado, quero que o sidecar grave o agregado Mi Fitness do dia na minha conta, para o dtracker ter passos/sono/kcal sem eu exportar CSV.

**Why P1**: Sem persistência de produção não há produto.

**Acceptance Criteria**:

1. DADO `NODE_ENV=production` e um POST autenticado com 1–7 dias Mi Fitness válidos  
   QUANDO `POST /api/health/sync`  
   ENTÃO o sistema SHALL responder 200 `{ ok: true, upserted: N, days: [{ id, date }] }` e SHALL gravar/actualizar `health_days` **só** desse `userId`.

2. DADO um segundo POST com o mesmo `(userId, date, source)`  
   QUANDO o upsert corre  
   ENTÃO o sistema SHALL manter **uma** row e SHALL devolver o **mesmo** `id`.

3. DADO um POST sem sessão nem bearer válido  
   QUANDO a rota corre  
   ENTÃO o sistema SHALL responder 401 e SHALL NÃO escrever.

4. DADO `source` ≠ `com.xiaomi.wearable`, ou body com chave `samples`/`deltas`, ou `days.length > 7`, ou `date` inválida  
   QUANDO o parse corre  
   ENTÃO o sistema SHALL responder 400 e SHALL NÃO escrever.

5. DADO métrica ausente (`hrMinBpm: null`)  
   QUANDO o dia é gravado  
   ENTÃO a coluna SHALL ser SQL `NULL`, não `0`.

**Independent Test:** `parseHealthSyncPayload` + testes do upsert (ids estáveis); curl autenticado em local contra Turso de prod **só** na tarefa de migrate.

---

### P1: Emparelhar o telemóvel ⭐ MVP

**User Story**: Como utilizador na PWA, quero gerar um código em Ajustes e colá-lo no sidecar, para o telemóvel autenticar POSTs sem `AUTH_BYPASS` e sem depender do WebView Google.

**Why P1**: O login Google em WebView falhou neste HyperOS; produção não pode usar bypass.

**Acceptance Criteria**:

1. DADO um utilizador autenticado em `/settings`  
   QUANDO activa “Ligar pulseira”  
   ENTÃO o sistema SHALL mostrar **uma vez** um token de emparelhamento (não voltar a revelar o valor em claro) e SHALL guardar só o hash.

2. DADO o sidecar com esse token  
   QUANDO faz `POST /api/health/sync` com `Authorization: Bearer <token>`  
   ENTÃO o sistema SHALL autenticar como esse `userId` (equivalente a cookie).

3. DADO um token revogado ou inexistente  
   QUANDO o POST usa esse bearer  
   ENTÃO o sistema SHALL responder 401.

4. DADO cookie de sessão Auth.js válido  
   QUANDO o POST **não** manda bearer  
   ENTÃO o sistema SHALL autenticar pela sessão (caminho WebView, se funcionar noutro telemóvel).

**Independent Test:** testes puros de hash/verify + 401; no dispositivo: gerar em Ajustes, colar no sidecar, POST 200.

---

### P1: Sync diário no telemóvel ⭐ MVP

**User Story**: Como utilizador, quero que o sidecar sincronize ~23:00 e ao abrir, para não ligar o Mac nem lembrar-me todos os dias.

**Why P1**: “Actualizar diariamente” é o pedido original; o cron Vercel não serve.

**Acceptance Criteria**:

1. DADO permissões HC (tipos + background) e bateria sem restrições  
   QUANDO o worker `daily23h` dispara  
   ENTÃO o sidecar SHALL ler Health Connect (origem Xiaomi), agregar **até 3 datas locais**, POST para a URL de produção, e notificar sucesso (HTTP 2xx) ou “abre a app”.

2. DADO o sidecar a abrir em primeiro plano  
   QUANDO o auto-sync corre  
   ENTÃO o POST SHALL correr **fora** da main thread (sem `NetworkOnMainThreadException`) e SHALL mostrar HTTP e `date` no ecrã.

3. DADO falha de rede  
   QUANDO o worker corre  
   ENTÃO SHALL notificar falha e WorkManager SHALL `retry`; a PWA SHALL continuar utilizável.

4. DADO o Mac desligado e sem `adb reverse`  
   QUANDO o worker corre em produção  
   ENTÃO o POST SHALL ir para o host HTTPS do dtracker, **não** para `127.0.0.1:3750`.

**Independent Test:** QA no Xiaomi — abrir sidecar → 200; worker smoke 2 min → notificação 200. Não automatizado no Vitest.

---

### P1: Ver o dia na PWA ⭐ MVP

**User Story**: Como utilizador, quero ver na home (hoje) e em `/day/[date]` os totais da pulseira, para cruzar com o 💪 que eu marquei.

**Why P1**: Sem UI o sync é invisível.

**Acceptance Criteria**:

1. DADO uma row `health_days` para `today`  
   QUANDO `/home` renderiza  
   ENTÃO o sistema SHALL mostrar um cartão (DS actual: surface, Inter, sem verde de marca) com passos, kcal activas, sono (min) e FC min–máx se não-null.

2. DADO `/day/YYYY-MM-DD` com row  
   QUANDO a página renderiza  
   ENTÃO o sistema SHALL mostrar o mesmo cartão **desse** `date`, sem alterar a lista de 💪/água.

3. DADO dia sem row  
   QUANDO a página renderiza  
   ENTÃO o cartão SHALL dizer que não há dados da pulseira (não inventar `0`).

4. DADO sessões no JSON  
   QUANDO o cartão é mostrado  
   ENTÃO o sistema SHALL listar hora + duração; SHALL NÃO criar `entries`.

**Independent Test:** seed local.db com um dia e abrir `/home` e `/day`; dia sem seed = empty state.

---

### P2: Abrir Mi Fitness se o dia vier vazio

**User Story**: Como utilizador, quero um aviso se passos/sono de ontem estiverem vazios, para abrir o Mi Fitness e voltar a sincronizar.

**Why P2**: P-4 ainda não mediu o atraso; 3 dias já mitigam.

**Acceptance Criteria**:

1. DADO `today` ou D-1 com row mas `steps` e `sleepMinutes` ambos null  
   QUANDO a home mostra o cartão  
   ENTÃO o sistema SHALL sugerir abrir o Mi Fitness e depois o sidecar.

---

## Edge Cases

- WHEN dois sidecars do mesmo user POSTam o mesmo dia THEN uma row; último payload ganha.
- WHEN o body tem 8 dias THEN 400.
- WHEN timezone ≠ `America/Sao_Paulo` THEN 400 (P1; evita datas UTC no servidor).
- WHEN `days[].date` no futuro (>`today` servidor não; comparar com datas no payload apenas formato) THEN aceitar só `YYYY-MM-DD` válido; o sidecar NÃO envia futuro.
- WHEN HC devolve só Google Fit THEN o agregado Xiaomi vai vazio/`null`; o servidor rejeita se `source` for Google.
- WHEN o utilizador revoga o token THEN POSTs seguintes 401; Ajustes permite gerar outro.
- WHEN a migração `0005` corre na Turso THEN CI `db:migrate:prod` cria `health_days` uma vez; deploys seguintes no-op.
- WHEN visitante não autenticado abre `/home` THEN redirect `/` (já existe); a API health 401.

---

## Requirements

### RF-001: Tabela `health_days`
Única `(userId, date, source)`; FK user cascade; colunas do spike P-1.

### RF-002: `POST /api/health/sync` em produção
Remover 404 de `NODE_ENV===development`. Auth cookie ou bearer. Parse existente. Upsert existente.

### RF-003: Emparelhamento
Tabela de tokens (hash); emitir em Settings; revogar; sidecar guarda em EncryptedSharedPreferences.

### RF-004: Sidecar
Janela 3 dias, POST HTTPS, IO dispatcher, worker 23:00, sync ao abrir, notificação, origem Xiaomi.

### RF-005: UI
Cartão pulseira em home e day; DS UI.md; sem 5.ª tab; sem auto-entry.

### RF-006: Testes
Vitest co-localizado; cobertura dos ramos de `parseHealthSyncPayload` + auth bearer (funções puras) + formatação do cartão; QA checklist Android.

### RF-007: Qualidade CI
`pnpm test` / `test:coverage`, `tsc --noEmit`, `pnpm build`; migrate `0005` **antes** do primeiro deploy com a rota viva.

---

## Requirement Traceability

| Requirement ID | Story | Phase | Status |
| -------------- | ----- | ----- | ------ |
| HLTH-01 | P1: Gravar Turso (200 + upsert) | Tasks | Implemented |
| HLTH-02 | P1: 401 / 400 / null vs 0 | Tasks | Implemented |
| HLTH-03 | P1: Emparelhar token | Tasks | Implemented |
| HLTH-04 | P1: Cookie também autentica | Tasks | Implemented |
| HLTH-05 | P1: Worker 23:00 + auto-open + HTTPS | Tasks | Implemented |
| HLTH-06 | P1: Sem NetworkOnMain | Tasks | Implemented |
| HLTH-07 | P1: UI home + day + empty | Tasks | Implemented |
| HLTH-08 | P1: Sessões visíveis, sem `entries` | Tasks | Implemented |
| HLTH-09 | P2: Aviso Mi Fitness | Tasks | Implemented |
| HLTH-10 | P1: Testes + CI + migrate | Tasks | Implemented |

**ID format:** `HLTH-NN`  
**Coverage:** 10 total, 10 mapped in `tasks.md` (T2–T9)

---

## Success Criteria

- [ ] POST produção 200 upsert idempotente; 401/400 cobertos por teste
- [ ] Xiaomi sincroniza sem Mac; notificação de falha
- [ ] Home e `/day` mostram pulseira; 💪/peso/água iguais
- [ ] `pnpm test` inclui os ACs de parse/auth/janela; coverage do módulo `lib/health-sync.ts` sem ramos mortos óbvios
- [ ] Uma noite com `daily23h HTTP 200` contra produção **sem** abrir o sidecar (critério P-3 do spike)

---

## Technical Notes

- Reutilizar `lib/health-sync.ts`, `db/queries/health-days.ts`, `0005_health_days.sql` — **commitar** no git `app/` nesta feature.
- AD-001: `date` no payload é civil local; páginas leem `searchParams.date`.
- AD-005: extrair verify de bearer e formatação do cartão para funções puras.
- `AUTH_BYPASS` permanece só `NODE_ENV=development`.
