# Feature: Calendário mensal de peso

**Status:** Confirmed  
**Complexity:** Medium  
**Created:** 2026-12-08  
**Surface:** `/weight` — abaixo da tendência SMA-7, do gráfico de 7 dias e da meta

---

## Problem Statement

O histórico de peso mostra tendência e os últimos 7 dias, mas não o mês completo. O utilizador precisa de ver, dia a dia, os kg já registados e percorrer meses anteriores **sem** alterar a tendência, o gráfico nem a data da página.

O protótipo local (`NODE_ENV !== "production"`) já validou a grelha com kg por dia e a navegação isolada ao calendário. Esta spec descreve a versão de produção.

## Goals

- [x] Em `/weight`, o utilizador vê o mês corrente (data local via `DateSync` / `?date=`) com o peso de cada dia
- [x] Setas no título do calendário mudam **apenas** o mês visível da grelha
- [x] Tendência SMA-7, gráfico de 7 dias e formulário de meta permanecem ancorados a `today`
- [x] O chrome do protótipo (`?variant=`, `PrototypeSwitcher`, dump `PROTOTYPE`) não entra em produção

## Out of Scope

| Feature | Reason |
| ------- | ------ |
| Variantes B (calor) e C (semanas) | Protótipo de exploração; produção usa a grelha com kg |
| Mês na URL / `searchParams` | Mudaria `DateSync` e o resto da página |
| Meses futuros | Igual ao calendário de entradas: seta seguinte desactivada no mês corrente |
| Toque na célula para editar/registar peso | Edição continua no gráfico de 7 dias |
| Heatmap, legendas extra, totais do mês | Não pedidos |
| Offline queue / cache persistente do mês | Leitura; falha de fetch não bloqueia o resto da página |
| Alterar schema / novas queries de agregação | `getWeightsForMonth` e `GET /api/weight/[month]` já existem |
| Ranking, metas calóricas, partilha | Fora do produto |

---

## Assumptions & Open Questions

| Assumption / decision | Chosen default | Rationale | Confirmed? |
| --------------------- | -------------- | --------- | ---------- |
| Visual da grelha | Número do dia + kg (variante A do protótipo) | Pedido original: «calendário mensal … com os pesos por dia» | y |
| Células só de leitura | Sem acção de tap | Edição já existe no gráfico de 7 dias; toque seria feature nova | y |
| Estado do mês | React local, não URL | «navegação por mês (solo para el calendario)» | y |
| Mês inicial | `today.slice(0, 7)` (YYYY-MM) | «mês vigente» | y |
| Semana | Domingo → Sábado | Igual a `MonthGrid` / `CalendarView` | y |
| Dias futuros (mês corrente) | Visíveis, atenuados, sem kg | Igual ao calendário de entradas | y |
| Dia de hoje | Anel `ring-2 ring-primary` | Igual ao protótipo e ao calendário de entradas | y |
| Dia sem peso (passado) | Mostrar `·` no lugar do kg | Distingue «sem registo» de «ainda não chegou» | y |
| Fetch de outro mês | `GET /api/weight/YYYY-MM`, cache em memória por mês | API e query já existem; padrão de `CalendarView` | y |
| Falha de fetch | Grelha do mês pedido fica sem kg; resto da página intacto | Sem toast/retry nesta fatia | y |
| Título do mês | `pt-BR`, mês longo + ano, como `CalendarView` | Consistência | y |
| Produção | Remover gate `NODE_ENV`, switcher e dump do protótipo | Spec é da feature real, não do throwaway | y |

**Open questions:** nenhuma em aberto sem default — as linhas com Confirmed? = n usam o default acima até haver correcção.

---

## User Stories

### P1: Ver o mês corrente com kg por dia ⭐ MVP

**User Story**: Como utilizador autenticado, quero ver abaixo do histórico de peso um calendário do mês vigente com o kg de cada dia, para consultar o mês inteiro sem sair de `/weight`.

**Why P1**: Sem a grelha não há a actualização.

**Acceptance Criteria**:

1. DADO que o utilizador autenticado está em `/weight`  
   QUANDO a página carrega com `today` (via `?date=` ou data local)  
   ENTÃO o sistema SHALL renderizar, abaixo da tendência, do gráfico de 7 dias e da meta, uma grelha de 7 colunas do mês `today.slice(0, 7)` com cabeçalhos `Dom`…`Sáb`.

2. DADO um dia do mês visível com peso registado e `date <= today`  
   QUANDO a grelha é mostrada  
   ENTÃO o sistema SHALL mostrar o número do dia e o peso em kg com locale `pt-BR` (até 1 casa decimal).

3. DADO um dia do mês visível sem peso e `date <= today`  
   QUANDO a grelha é mostrada  
   ENTÃO o sistema SHALL mostrar o número do dia e `·` no lugar do kg.

4. DADO que `today` cai no mês visível  
   QUANDO a grelha é mostrada  
   ENTÃO a célula de `today` SHALL ter anel de destaque (`ring-2 ring-primary`) e os dias com `date > today` SHALL estar visíveis, atenuados e sem kg.

5. DADO um visitante não autenticado  
   QUANDO pede `/weight`  
   ENTÃO o sistema SHALL redireccionar para `/` (comportamento já existente da página).

**Independent Test**: Abrir `/weight` no mês corrente e conferir grelha + kg (ou `·`) em dias passados; hoje com anel; dias futuros atenuados.

---

### P1: Navegar meses só no calendário ⭐ MVP

**User Story**: Como utilizador, quero avançar e recuar o mês **só** no calendário, para ver pesos antigos sem mudar a tendência nem o gráfico dos últimos 7 dias.

**Why P1**: Pedido explícito; sem isto o calendário fica preso ao mês corrente.

**Acceptance Criteria**:

1. DADO o calendário no mês M  
   QUANDO o utilizador activa «Mês anterior»  
   ENTÃO o título SHALL passar para o mês civil anterior (incluindo Dezembro → Janeiro do ano anterior) e a grelha SHALL mostrar os dias desse mês.

2. DADO o calendário num mês anterior a `today.slice(0, 7)`  
   QUANDO o utilizador activa «Próximo mês»  
   ENTÃO o título e a grelha SHALL avançar um mês civil (incluindo Dezembro → Janeiro do ano seguinte), sem ultrapassar o mês corrente.

3. DADO o calendário já no mês de `today`  
   QUANDO a navegação é renderizada  
   ENTÃO «Próximo mês» SHALL estar desactivado (não pointer, opacidade reduzida) e o sistema SHALL NÃO pedir nem mostrar um mês futuro.

4. DADO que o utilizador mudou o mês do calendário  
   QUANDO a grelha actualiza  
   ENTÃO o cartão SMA-7, o gráfico de 7 dias (eixo e pontos de `today-6`…`today`) e o formulário de meta SHALL permanecer inalterados; `?date=` NÃO SHALL mudar por causa desta navegação.

5. DADO um mês ainda não carregado no cliente  
   QUANDO o utilizador navega para esse mês  
   ENTÃO o sistema SHALL pedir `GET /api/weight/YYYY-MM` (sessão do utilizador) e preencher a grelha com o `Record<date, kg>` devolvido.

6. DADO que o mesmo mês já foi pedido nesta visita  
   QUANDO o utilizador volta a esse mês  
   ENTÃO o sistema SHALL reutilizar o mapa em memória e NÃO SHALL ser obrigatório um novo pedido de rede.

**Independent Test**: Recuar para o mês anterior → título e grelha mudam, gráfico continua nos 7 dias de hoje, URL sem novo `date`; avançar de volta → seta seguinte desactiva no mês corrente.

---

### P1: API e dados do mês (já existentes, contrato fixo)

**User Story**: Como cliente do calendário, quero os pesos de um mês via API autenticada, para preencher a grelha ao navegar.

**Why P1**: Sem contrato estável a navegação não tem dados.

**Acceptance Criteria**:

1. DADO um utilizador autenticado e `month` no formato `YYYY-MM`  
   QUANDO pede `GET /api/weight/{month}`  
   ENTÃO o sistema SHALL responder 200 com JSON `Record<string, number>` (chaves `YYYY-MM-DD`, valores kg) **só** dos pesos desse utilizador nesse mês.

2. DADO um pedido sem sessão  
   QUANDO pede `GET /api/weight/{month}`  
   ENTÃO o sistema SHALL responder 401.

3. DADO `month` que não casa `/^\d{4}-\d{2}$/`  
   QUANDO pede a rota  
   ENTÃO o sistema SHALL responder 400.

4. DADO um mês sem pesos  
   QUANDO a API responde 200  
   ENTÃO o corpo SHALL ser `{}` e a grelha SHALL mostrar todos os dias passados com `·`.

**Independent Test**: Contratos já cobertos pela rota existente; a UI trata `{}` como mês vazio.

---

## Edge Cases

- WHEN o utilizador clica «Mês anterior» duas vezes depressa THEN o calendário SHALL acabar no mês correspondente aos dois recuos; respostas de fetch fora de ordem NÃO SHALL pintar um mês que já não é o visível (cache por chave de mês; o mês mostrado é o estado local).
- WHEN o fetch de um mês falha (rede, 5xx) THEN o sistema SHALL deixar a grelha desse mês sem kg (`·`) e NÃO SHALL alterar tendência, gráfico nem meta.
- WHEN `today` é 1 de Janeiro e o utilizador recua THEN o sistema SHALL mostrar Dezembro do ano anterior.
- WHEN o mês visível não contém `today` THEN nenhuma célula SHALL ter anel de hoje; nenhum dia desse mês SHALL ser tratado como futuro.
- WHEN a página recebe `?date=` de um dia de outro mês (DateSync) THEN o mês inicial do calendário SHALL ser o mês dessa data, não UTC do servidor.
- WHEN o utilizador não autenticado acede à API THEN 401; a página `/weight` continua a redireccionar para `/`.

---

## Requirements

### RF-001: Posição na página
O calendário vive no fundo de `/weight`, depois de tendência, gráfico de 7 dias, meta e disclaimer (se existir).

### RF-002: Grelha mensal
7 colunas; células em branco até ao 1.º dia da semana; um dia por célula; número do dia + kg ou `·`.

### RF-003: Navegação
Cabeçalho com «Mês anterior», título capitalizado do mês (`pt-BR`, longo + ano), «Próximo mês» desactivado no mês de `today`.

### RF-004: Isolamento de estado
`month` do calendário é estado de cliente. Não escreve `searchParams.date` nem `variant`. Não refetch da série de 90 dias / SMA-7 / gráfico por causa da seta.

### RF-005: Carga inicial
SSR (ou fetch inicial na página) com `getWeightsForMonth(userId, currentMonth)` para o mês de `today`; navegações seguintes usam `GET /api/weight/[month]`.

### RF-006: Auth
Apenas o dono dos pesos vê os seus dados. API e página já autenticam; a feature não abre dados cruzados.

### RF-007: Produção sem protótipo
Remover `WeightHistoryPrototype` / `PrototypeSwitcher` / `?variant=` / script `prototype:weight-history` da superfície de produção. O componente de produção não imprime `PROTOTYPE`.

### RF-008: Funções puras testáveis
Aritmética de mês (`prevMonth` / `nextMonth`), geração de células e formatação de kg extraídas e cobertas por testes unitários (padrão `compute*` / `CalendarView`). Sem testes de render React.

---

## Requirement Traceability

| Requirement ID | Story | Phase | Status |
| -------------- | ----- | ----- | ------ |
| WCAL-01 | P1: Ver mês corrente | Execute | Verified |
| WCAL-02 | P1: Ver mês corrente (kg / vazio / hoje / futuro) | Execute | Verified |
| WCAL-03 | P1: Navegar meses | Execute | Verified |
| WCAL-04 | P1: Isolar do resto de `/weight` | Execute | Verified |
| WCAL-05 | P1: Fetch + cache por mês | Execute | Verified |
| WCAL-06 | P1: Contrato API | — (já existe) | Verified |
| WCAL-07 | P1: Tirar chrome de protótipo | Execute | Verified |
| WCAL-08 | P1: Testes das funções puras | Execute | Verified |

**ID format:** `WCAL-NN`  
**Coverage:** 8 total, 8 mapped to execute, 0 unmapped

Mapeamento RF → WCAL: RF-001/002 → WCAL-01/02; RF-003 → WCAL-03; RF-004 → WCAL-04; RF-005 → WCAL-05/06; RF-006 → WCAL-06; RF-007 → WCAL-07; RF-008 → WCAL-08.

---

## Success Criteria

- [x] Em produção, `/weight` mostra o calendário do mês corrente com kg por dia, sem barra de variantes nem texto `PROTOTYPE`
- [x] Recuar/avançar mês muda só título + grelha; SMA-7 e gráfico dos 7 dias de `today` ficam iguais
- [x] Seta seguinte inactiva no mês corrente; não há mês futuro
- [x] `pnpm test` cobre `prevMonth` / `nextMonth` / células do mês (viragem de ano, mês vazio, futuro vs passado)
- [x] `GET /api/weight/YYYY-MM` continua 401/400/200 como hoje

---

## Technical Notes

- Reutilizar o padrão de `CalendarView`: estado `month`, mapa `byMonth`, `navigate(target)`, seta seguinte `disabled={month === today.slice(0, 7)}`.
- Dados: `getWeightsForMonth` (`db/queries/weights.ts`) + `app/api/weight/[month]/route.ts` (auth, `YYYY-MM`, JSON). Sem migração Drizzle.
- `today` e o mês inicial vêm da página (`searchParams.date` / AD-001). O calendário não introduz um segundo relógio.
- Componente de produção: client component dedicado (ex. `WeightMonthCalendar`); a página Server Component passa `month`, `today` e `weights` iniciais.
- O ficheiro actual `components/weight-history-prototype.tsx` é throwaway — substituir, não promover o switcher.
- Dimensões implícitas não aplicáveis neste âmbito: idempotência de escrita, rate limit extra, TTL, observabilidade, dependências externas, transições de ciclo de vida. Auth e validação `YYYY-MM` já estão na rota.
