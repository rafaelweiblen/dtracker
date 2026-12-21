# Feature: Pulseira — UI de dia e tendência

**Status:** Confirmed  
**Complexity:** Large  
**Created:** 2026-12-21  
**Parent:** `.specs/features/health-days-sync/spec.md`  
**Surface:** `/home`, `/day/[date]`, `/calendar`, `/health/[date]`, `/health/trend`  
**Não é:** 5.ª tab, auto-💪, promover `/prototype/future`

---

## Problem Statement

O sidecar já grava `health_days` (passos, kcal, sono leve/fundo/sesta, FC, sessões). A PWA mostra um cartão que some quando não há row, usa `—` em vez de copy clara, não parte o sono, e não tem tendência. O protótipo throwaway validou o UX; falta a superfície de produção.

## Goals

- [ ] Home e `/day/[date]`: quatro quadrantes sempre visíveis **abaixo** de peso e sequência
- [ ] Métrica ausente: título + `sem dados` (nunca `0`, nunca esconder o tile)
- [ ] `/health/[date]`: sono leve/fundo + treinos da pulseira (não 💪)
- [ ] `/health/trend`: 7/14 dias com números nas barras; sono empilhado + legenda
- [ ] Vitest 1:1 com os ACs das funções puras; CI com thresholds 100% nesses módulos

## Out of Scope

| Feature | Reason |
| ------- | ------ |
| Promover `/prototype/future` | Throwaway; Tailwind/`UI.md` na PWA |
| 5.ª tab | AD-008; nav continua 4 itens |
| Auto-criar `entries` | AD-006 |
| Migração Drizzle | Colunas light/deep/nap já existem |
| Testes de React / Turso | AD-005 / TESTING.md |
| iOS / HealthKit | Fora do P1 |

---

## Assumptions & Open Questions

| Assumption / decision | Chosen default | Rationale | Confirmed? |
| --------------------- | -------------- | --------- | ---------- |
| Rotas | `/health/[date]` e `/health/trend?date=&period=7d\|14d` | Sem 5.ª tab; detalhe separado do 💪 | y |
| Empty copy | `sem dados` por métrica | Pedido do utilizador no protótipo | y |
| Labels | Passos, Calorias, Sono, Pulso | Protótipo; não Activo/FC | y |
| Sono tendência | Empilhado fundo (vermelho, baixo) + leve (cinzento, cima) | Dois tipos no dump Mi Fitness | y |
| Sesta | Só no detalhe do dia | Não misturar com a noite | y |
| Barras | Valor visível; clique = dia | Utilizador não deve ter de tocar para ler | y |
| Janela tendência | Ancorada em `date` (≤ hoje) | Tocar 12 Dez mostra a semana que acaba nesse dia | y |
| Compacto 14d | `11,9k` / `74` | Cabe em 14 colunas | y |
| Sessões | Título via `exerciseType` HC; fallback `Outro` | Dump: corrida, bicicleta estática, outro | y |

---

## User Stories

### P1: Quadrantes na home ⭐ MVP

**User Story**: Como utilizador, quero ver passos, calorias, sono e pulso abaixo do peso e da sequência, mesmo quando um valor falta, para não ter de abrir outro ecrã só para saber se a pulseira sincronizou.

**Acceptance Criteria**:

1. DADO `/home` ou `/day/[date]` com ou sem row `health_days`  
   QUANDO a página renderiza  
   ENTÃO o sistema SHALL mostrar quatro quadrantes (Passos, Calorias, Sono, Pulso) **abaixo** dos cartões de peso e sequência.

2. DADO uma métrica `null` ou row ausente  
   QUANDO o quadrante renderiza  
   ENTÃO o sistema SHALL mostrar o título e o texto `sem dados` e SHALL NÃO mostrar `0` inventado.

3. DADO uma métrica presente  
   QUANDO o quadrante renderiza  
   ENTÃO o sistema SHALL mostrar o valor formatado em `pt-BR` (passos, `kcal`, sono `h min`, pulso `bpm`).

4. DADO o utilizador toca nos quadrantes  
   QUANDO navega  
   ENTÃO o sistema SHALL abrir `/health/{date}` desse dia.

**Independent Test:** `formatMetricOrEmpty` + `healthDayToView`; QA visual na home.

---

### P1: Dia da pulseira ⭐ MVP

**User Story**: Como utilizador, quero ver a noite partida em leve/fundo e os treinos que a band gravou, para não confundir com o 💪 manual.

**Acceptance Criteria**:

1. DADO `/health/YYYY-MM-DD` autenticado e data ≤ hoje  
   QUANDO a página renderiza  
   ENTÃO o sistema SHALL mostrar os quatro quadrantes desse `date` e uma faixa de 7 dias **a acabar nessa data**.

2. DADO `sleepMinutes` não-null  
   QUANDO a secção Sono renderiza  
   ENTÃO o sistema SHALL mostrar barra leve/fundo, legenda com minutos, e sesta só se `sleepNapMinutes` > 0.

3. DADO `sleepMinutes` null  
   QUANDO a secção Sono renderiza  
   ENTÃO o sistema SHALL dizer que não há sono (não inventar duração).

4. DADO `sessions` no JSON  
   QUANDO a lista de treinos renderiza  
   ENTÃO o sistema SHALL listar título (`sessionTitle`), hora e minutos; SHALL NÃO criar `entries`.

5. DADO sessão com `exerciseType` desconhecido  
   QUANDO o título é formatado  
   ENTÃO o sistema SHALL usar `Outro`.

**Independent Test:** `sessionTitle` + view com light/deep/nap; QA 11 Dez.

---

### P1: Tendência 7/14 dias ⭐ MVP

**User Story**: Como utilizador, quero ver passos, sono e treino da pulseira ao longo da semana com o número em cima da barra, para comparar dias sem tocar.

**Acceptance Criteria**:

1. DADO `/health/trend?date=D&period=7d`  
   QUANDO a tendência calcula  
   ENTÃO o sistema SHALL usar as 7 datas que **acabam em D** (D ≤ hoje).

2. DADO a mesma URL com `period=14d`  
   QUANDO as labels são formatadas  
   ENTÃO o sistema SHALL usar labels compactos (`k` nos passos; treino sem a palavra `min`).

3. DADO dias com `steps` null ou sem row  
   QUANDO a média de passos é calculada  
   ENTÃO o sistema SHALL excluir esses dias do denominador.

4. DADO sono null (ex. 10 e 20 Dez no dump)  
   QUANDO a média de sono e as barras são calculadas  
   ENTÃO o sistema SHALL ignorar esses dias na média e SHALL NÃO empilhar segmentos nessa barra.

5. DADO sessões só em alguns dias  
   QUANDO o total de treino é calculado  
   ENTÃO o sistema SHALL somar `sessions[].minutes` e SHALL NÃO incluir 💪 de `entries`.

6. DADO uma noite com leve e fundo  
   QUANDO a barra de sono é descrita  
   ENTÃO o sistema SHALL devolver segmentos fundo + leve (fundo na base).

7. DADO o utilizador toca numa barra  
   QUANDO navega  
   ENTÃO o sistema SHALL abrir `/health/{date}` desse dia.

**Independent Test:** `health-trend.test.ts` com fixture 10–20 Dez; QA a partir de 12 Dez.

---

### P2: Entrada no calendário

**User Story**: Como utilizador no calendário, quero um cartão da pulseira do dia corrente (`?date=`), para chegar ao detalhe sem 5.ª tab.

**Acceptance Criteria**:

1. DADO `/calendar` autenticado  
   QUANDO a página renderiza  
   ENTÃO o sistema SHALL mostrar os quatro quadrantes do `today` da página com link para `/health/{today}`.

---

## Edge Cases

- WHEN data futura em `/health/[date]` THEN redirect `/home`.
- WHEN data inválida THEN 404.
- WHEN visitante não autenticado THEN redirect `/`.
- WHEN 14d inclui dias sem dump THEN tiles/barras `sem dados` / `—`, médias só com presentes.
- WHEN pulso só min ou só máx THEN `N bpm` (format existente).

---

## Requirements

### RF-001: Quadrantes sempre visíveis
Quatro tiles; empty = `sem dados`.

### RF-002: Rotas pulseira
`/health/[date]`, `/health/trend`; 4 tabs.

### RF-003: Sono partido
View inclui light/deep/nap; tendência empilha fundo+leve.

### RF-004: Tendência pura
Range, médias, labels, stack em `lib/health-trend.ts`.

### RF-005: Testes + CI
Vitest dos ACs; thresholds 100% em `health-pulse-format.ts` e `health-trend.ts`.

---

## Requirement Traceability

| Requirement ID | Story | Status |
| -------------- | ----- | ------ |
| HPUI-01 | Quadrantes home/day + empty | Implemented |
| HPUI-02 | Link para `/health/{date}` | Implemented |
| HPUI-03 | Dia: sono + treinos | Implemented |
| HPUI-04 | `sessionTitle` | Implemented |
| HPUI-05 | Tendência 7d ancorada | Implemented |
| HPUI-06 | Labels 14d compactos | Implemented |
| HPUI-07 | Médias ignoram null | Implemented |
| HPUI-08 | Stack sono + total treino | Implemented |
| HPUI-09 | Calendário entrada | Implemented |
| HPUI-10 | Coverage CI | Implemented |

---

## Success Criteria

- [ ] Home 20 Dez: passos/kcal/pulso com valor; sono `sem dados`
- [ ] Dia 11 Dez: leve 7h09, fundo 2h01, dois treinos
- [ ] Tendência a acabar em 12 Dez inclui 11.851 e não os dias 14–20
- [ ] `pnpm test:coverage` com 100% nos módulos puros da feature
- [ ] `pnpm tsc --noEmit` e `pnpm build` verdes
