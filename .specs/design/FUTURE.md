# dtracker Future — sistema de design (rascunho)

**Status:** aplicado na PWA (2026-12-20). Fonte de verdade em produção: [UI.md](UI.md).  
**Criado:** 2026-12-20  
**Versão:** 0.1 · tema escuro · grid 8px · mobile-first  
**Origem:** boards Gemini em [`references/future/`](references/future/) (app de eventos). Linguagem visual copiada; domínio remapeado para hábitos (exercício, água, peso, calendário, health).

Protótipo throwaway: `/prototype/future` (dev-only).

---

## O que se copia vs o que se descarta

| Copiar | Não copiar |
| ------ | ---------- |
| Paleta crimson, dark surfaces, glow | Copy de eventos / “Comprar ingresso” / QR / ticket |
| Tipografia Inter, escala 32/22/16/14/12/10 | 5 tabs de “ingressos / favoritos” |
| Grid 8px, radii 4–16, botões filled/outline/ghost | Slider de preço, stepper de quantidade de ingressos |
| Date picker, chips, bottom nav, KPI cards, charts | Carrossel de categorias de cinema/teatro |

---

## Filosofia

Dark, denso, **acento vermelho** como acção (não como “escape”). Superfícies em camadas (`#0B0B0C` → `#18181A` → `#222228`). O verde fica só para sucesso/streak positivo; o vermelho é marca e CTA, **não** erro (erro = `#EF4444` distinto).

Contraste: texto principal `#FFFFFF` em fundo `#0B0B0C`. Corpo secundário `#A3A3A3` só em meta, nunca em corpo longo.

---

## Tokens

### Cor — marca

| Token | Hex | Uso dtracker |
| ----- | --- | ------------ |
| `--dt-red` | `#E50914` | CTA, tab activa, dia seleccionado, FAB |
| `--dt-red-glow` | `#FF2A3B` | hover / pressed / glow |
| `--dt-red-deep` | `#980000` | pressed, detalhes |
| `--dt-red-grad-from` | `#FF1E38` | FAB, header hero |
| `--dt-red-grad-to` | `#8B0000` | FAB, header hero |

### Cor — superfície (dark)

| Token | Hex | Uso |
| ----- | --- | --- |
| `--dt-bg` | `#0B0B0C` | fundo da app |
| `--dt-surface` | `#18181A` | cards, sheets |
| `--dt-elevated` | `#222228` | inputs, nav, chips inactivos |
| `--dt-border` | `#2E2E38` | 1px borders |
| `--dt-ink` | `#FFFFFF` | títulos, valores |
| `--dt-muted` | `#A3A3A3` | legendas, placeholders |

### Cor — semântica

| Token | Hex | Uso |
| ----- | --- | --- |
| `--dt-success` | `#22C55E` | streak, água ok, variação positiva |
| `--dt-warning` | `#F59E0B` | meta em risco |
| `--dt-danger` | `#EF4444` | erro de formulário, delete |
| `--dt-info` | `#3B82F6` | links / info |

### Cor — dados (board 03)

| Token | Hex | Uso |
| ----- | --- | --- |
| `--dt-chart-line` | `#E50914` | SMA-7 peso, tendência |
| `--dt-chart-glow` | `#FF4D6D` | highlight no gráfico |
| `--dt-chart-coral` | `#FF6B6B` | série 2 |
| `--dt-chart-purple` | `#7C3AED` | série 3 |
| `--dt-chart-grid` | `#222228` | grelha |
| `--dt-chart-axis` | `#9CA3AF` | eixos |
| `--dt-tooltip` | `#1E1E24` | tooltip |

### Espaço (grid 8)

`4 / 8 / 16 / 24 / 32` — nada fora desta escala. Padding de card = 16. Gap de secção = 16. Nav inferior = 64 (+ safe area).

### Raio

| Token | px | Uso |
| ----- | -- | --- |
| `--dt-r-sm` | 4 | chips, badges |
| `--dt-r-md` | 8 | inputs, botões secundários |
| `--dt-r-lg` | 12 | botões primários, date chips |
| `--dt-r-xl` | 16 | cards, sheets, date picker |

### Elevação

Sem `shadow-sm` cinzento. Cards: borda `--dt-border` sobre `--dt-surface`. Destaque: **glow crimson** (`0 0 24px rgba(229, 9, 20, 0.35)`) só em CTA / dia activo / FAB.

---

## Tipografia

Fonte: **Inter** (UI) + **SF Pro Display** se nativo. Fora: Inter via `next/font`. **Não** Fraunces/Nunito deste sistema.

| Nível | Tamanho | Peso | Uso dtracker |
| ----- | ------- | ---- | ------------ |
| Display / KPI | 32px | Bold, tabular | peso do dia, streak, kcal |
| H1 | 32px | Bold | “Hoje”, “Calendário” |
| H2 | 22px | Semibold | secções (“Sequência”, “Esta semana”) |
| H3 | 16px | Semibold | título de card / entrada |
| Body | 14px | Regular | descrições, formulários |
| Small | 12px | Regular | hora, meta |
| Caption | 10px | Medium | labels uppercase, nav |

Números de métrica: `font-variant-numeric: tabular-nums`. Variação +/−: success / danger, 10px.

---

## Componentes → ecrãs dtracker

### Botões

- **Primário:** fundo `--dt-red`, texto branco, radius 12, altura 48. Estados: default / pressed (`--dt-red-deep`) / disabled (`--dt-elevated` + muted). Acção: Salvar, Treinei, Sincronizar.
- **Secundário:** outline `--dt-red`, fundo transparente. Cancelar, Ver detalhes.
- **Terciário / ghost:** texto `--dt-muted`, sem borda. “Ver todos”.
- FAB: círculo 56, gradiente crimson, glow. Substitui o FAB verde actual.

### Chips

Filtro de período (`Hoje` / `7 dias` / `30 dias`), tipo (`Exercício` / `Água`). Activo = filled red; inactivo = `--dt-elevated`.

### Inputs

Fundo `--dt-elevated`, borda `--dt-border`, radius 8. Foco: borda `--dt-red`. Erro: borda `--dt-danger` + texto 12px abaixo. Sucesso: ícone `--dt-success` à direita. Search: ícone à esquerda, clear à direita.

### Cards

- **Log do dia:** foto opcional não; em vez disso tipo (💪/💧) + descrição + hora. Badge de estado (hoje / streak) como “AO VIVO” do board — pill red no canto.
- **Peso / KPI:** número 32 Bold + delta % + label 12. Fundo `--dt-surface`.
- **Horizontal:** thumbnail não; ícone + texto + chevron.

### Navegação

Bottom nav **4 itens** (não 5 do board): Home, Calendário, Peso, Definições. Activo: ícone + label `--dt-red`. Inactivo: `--dt-muted`. Fundo `--dt-surface` / blur.

Tabs internas (calendário): `Mês` / `Semana` no estilo “Destaques | Próximos | Passados”.

### Calendário e data (board 02)

- Date picker mensal: header mês, D–S, hoje = anel red, seleccionado = disco `--dt-red`, dias com entrada = ponto red.
- Strip compacto horizontal: 7 dias, seleccionado filled red (substitui o strip actual).
- Range: chips `Hoje` / `Este fim de semana` / `30 dias` + “Aplicar” primário / “Limpar” ghost.
- Time slots: para log de exercício com hora, se um dia existir; senão omitir.

### Formulários dtracker

- Log exercício: textarea 14px + date chip (abre o picker do board).
- Peso: input numérico tabular + stepper só se fizer sentido (kg .1). **Não** copiar “quantidade de ingressos”.
- Settings: switches (notificações health, etc.) track red quando on.

### Gráficos (board 03 → peso / health)

- Linha peso / SMA-7: `--dt-chart-line`, fill suave crimson, ponto activo com glow.
- Barras: ranking exercício / passos por dia.
- Donut: opcional (kcal vs meta) — não no v1 do futuro.
- KPI row: peso actual, variação 7d, streak — três cards.
- Period selector: `Hoje | 7d | 30d | Mês | Ano` — 30d activo = red.
- Ranking lista: `#1` red, restantes muted.

---

## CSS (ainda não importar)

Para quando for implementar — **não** colar em `globals.css` agora:

```css
:root {
  --dt-red: #e50914;
  --dt-red-glow: #ff2a3b;
  --dt-red-deep: #980000;
  --dt-red-grad-from: #ff1e38;
  --dt-red-grad-to: #8b0000;
  --dt-bg: #0b0b0c;
  --dt-surface: #18181a;
  --dt-elevated: #222228;
  --dt-border: #2e2e38;
  --dt-ink: #ffffff;
  --dt-muted: #a3a3a3;
  --dt-success: #22c55e;
  --dt-warning: #f59e0b;
  --dt-danger: #ef4444;
  --dt-info: #3b82f6;
  --dt-r-sm: 4px;
  --dt-r-md: 8px;
  --dt-r-lg: 12px;
  --dt-r-xl: 16px;
  --background: var(--dt-bg);
  --foreground: var(--dt-ink);
  --primary: var(--dt-red);
  --card: var(--dt-surface);
  --muted-foreground: var(--dt-muted);
  --border: var(--dt-border);
  --destructive: var(--dt-danger);
}
```

---

## Mapa para o código actual

| Hoje (UI.md / PWA) | Future |
| ------------------- | ------ |
| Fundo claro, acento verde | Fundo `#0B0B0C`, acento `#E50914` |
| Fraunces + Nunito | Inter 32/22/16/14/12/10 |
| Cards `rounded-2xl shadow-sm` | Cards 16px, borda `#2E2E38`, glow só no CTA |
| FAB verde | FAB crimson + glow |
| Calendário / strip actual | Date picker + strip compacto do board 02 |
| Gráfico peso | Linha + KPIs do board 03 |
| Bottom nav | Mesmos 4 destinos, estilo dark + red |

---

## Fora deste extracto

- Aplicar tokens na PWA / Tailwind
- Protótipo da home
- Light mode (o board é dark-only; light fica para depois)
- iOS nativo / Health no visual

**Protótipo throwaway:** `pnpm prototype:future` → [http://localhost:3750/prototype/future](http://localhost:3750/prototype/future)  
**Guia HTML:** [`public/design-system.html`](../../public/design-system.html) → [http://localhost:3750/design-system.html](http://localhost:3750/design-system.html)  
Código: `components/prototype-future/` · 404 em produção. A PWA já usa os tokens em [UI.md](UI.md).
