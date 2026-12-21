# UI Guidelines — Diet Tracker

**Produção actual:** este ficheiro (dark crimson, 2026-12-20).  
**Origem:** [FUTURE.md](FUTURE.md) extraído dos boards em `references/future/`.

Mobile-first, tema escuro, acento vermelho como acção. Verde só para sucesso (sequência, peso a descer). Erro = `#EF4444`, distinto da marca.

## Color Palette

| Token | Value | Usage |
|---|---|---|
| Background | `#0B0B0C` | Fundo da app |
| Surface | `#18181A` | Cards, sheets |
| Elevated | `#222228` | Inputs, chips inactivos, nav buttons |
| Border | `#2E2E38` | 1px |
| Text | `#FFFFFF` | Títulos, valores |
| Muted | `#B4B4B4` | Meta, placeholders (≥4.5:1) |
| Primary | `#E50914` | CTA, tab activa, dia seleccionado, FAB |
| Glow | `#FF2A3B` | Hover / glow |
| Success | `#22C55E` | Sequência, variação de peso negativa |
| Destructive | `#EF4444` | Erro, apagar |
| Info | `#3B82F6` / sky | Água |

Glow crimson (`0 0 24px rgba(229, 9, 20, 0.45)`) só em CTA / dia activo / FAB.

## Typography

Fonte: **Inter**.

| Nível | Tamanho | Uso |
| ----- | ------- | --- |
| Display / KPI | 32px / `text-display-home` / `text-metric` | Títulos de página, peso, streak |
| H2 | 22px | Secções (Exercícios, Água) |
| Body | 14px | Descrições, formulários |
| Small | 12px | Hora, meta |
| Caption / kicker | 10px uppercase | “Hoje”, nav |

Números: `tabular-nums`.

## Spacing

Grid 8px: `4 / 8 / 16 / 24 / 32`. Padding de card 16. Gap de secção 16. Nav 64px + safe area; `pb-20` no conteúdo.

## Cards

```
rounded-2xl border border-border bg-card p-4
```

Sem `shadow-sm` cinzento. Raio 16px.

## Buttons

- **Primary:** `bg-primary text-primary-foreground rounded-xl h-12` + glow no FAB/login
- **Secondary:** outline / `bg-secondary`
- **Destructive:** `text-destructive` — nunca usar o vermelho da marca para erro
- FAB: círculo 56px, glow crimson

## Icons

Família: **Phosphor** (`@phosphor-icons/react/ssr`). Traço arredondado.

| Uso | Peso | Tamanho |
| --- | ---- | ------- |
| Nav inactiva | `regular` | 22 |
| Nav activa | `fill` | 22 |
| Bolha de card / acção | `regular` | 18 dentro de 40×40 |
| Inline (label, meta) | `regular` / `fill` se estado | 16 |
| FAB | `bold` | 26 |

Bolha: `IconBubble` — `size-10 rounded-lg bg-secondary text-primary`. Água usa tom sky. Não usar Lucide nem emoji como ícone de UI.

Mapeamento: Início `House`, Calendário `CalendarBlank`, Peso `Scales`, Ajustes `Gear`, Exercício `Barbell`, Água `Drop`.

## Pulseira

Quatro quadrantes (Passos, Calorias, Sono, Pulso) abaixo de peso e sequência. Métrica ausente = título + `sem dados`. Detalhe em `/health/[date]`; tendência em `/health/trend`. Sem 5.ª tab.

## Bottom Navigation

4 itens: Início, Calendário, Peso, Ajustes. Activo = `#E50914`. Fundo `bg-card/90` + blur.

## Calendar

- Hoje: disco primary + glow
- Dias com exercício: ponto primary
- Água: sky; peso: amber
- Date picker: seleccionado filled; hoje = anel

## What NOT to do

- Verde como marca (é só sucesso)
- Vermelho da marca para mensagens de erro
- Fraunces / Nunito
- Copy de eventos / ingressos
- Side-stripe borders, gradient text
