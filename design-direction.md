# Direcção visual — Diet Tracker

**Escolha: dark crimson** (sistema futuro, Dez 2026)

- Superfícies em camadas `#0B0B0C` → `#18181A` → `#222228`; acento `#E50914` só em acção e selecção.
- **Tipografia**: Inter (uma família). Display 32, secção 22, corpo 14.
- Verde `#22C55E` só para sucesso (sequência, peso a descer). Erro `#EF4444`.
- **Composição**: mobile-first, grid 8px, glow só em CTA / dia activo / FAB.

Detalhe em `.specs/design/UI.md`.

## Verificação

- **Contraste**: muted `#B4B4B4` sobre fundo escuro; texto de corpo em branco.
- **Movimento**: landing e home respeitam `prefers-reduced-motion`.
- **Foco**: FAB, BottomNav e botões usam `focus-visible:ring-2 ring-ring`.
