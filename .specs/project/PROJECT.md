# DTracker — Rastreador de Dieta e Exercício

**Vision:** Aplicativo mobile-first para rastrear sessões de exercício, água e peso, com contadores de sequência e histórico visual.  
**For:** Uso pessoal — usuário único rastreando sua própria disciplina  
**Solves:** Falta de um lugar simples para registrar "exercitei hoje", água e peso e visualizar tendências ao longo do tempo

## Goals

- Registro rápido de exercícios com descrição (< 3 taps do início ao salvar)
- Visibilidade de consistência: streaks de exercício
- Funcionar offline — o app deve aceitar registros mesmo sem internet

## Tech Stack

**Core:**
- Framework: Next.js 16.2.4 (App Router)
- Language: TypeScript 5.x
- Database: Turso (libSQL/SQLite)

**Key dependencies:** Drizzle ORM, NextAuth v5, Serwist (PWA), idb (IndexedDB), Tailwind CSS v4

## Scope

**v1 inclui:**
- Autenticação com Google OAuth
- Registro de entradas: tipo (exercício/água) + descrição + data; peso em tabela própria
- Log diário com edição e exclusão por swipe
- Streak bar: dias consecutivos de exercício
- Calendário mensal com indicadores visuais por dia
- Página de detalhe para qualquer dia passado
- Seleção de data passada ao criar registro (não apenas hoje)
- PWA instalável com suporte offline via IndexedDB
- Fix Dates: corrigir datas de entradas salvas com timezone errado

**Explicitamente fora de escopo:**
- Multi-usuário ou compartilhamento
- Metas calóricas ou nutritivas
- Categorias além de exercício/água/peso
- Notificações push
- Exportação de dados

## Constraints

- Timeline: produto pessoal — sem deadline
- Technical: Vercel free tier, Turso free tier
- Resources: desenvolvedor solo
