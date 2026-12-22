# Briefing de identidade visual — dtracker

**Para:** designer (identidade / marca, não UI system)  
**De:** produto dtracker  
**Data:** 21 de dezembro de 2026  
**Âmbito:** marca nova. Ícones e marcas já usados na app **estão fora** — não iterar, não “melhorar o actual”. Partir do zero.

---

## 1. O pedido

Criar uma identidade visual para um tracker pessoal de hábitos: exercício, água, peso e dados de pulseira. O resultado tem de viver sobretudo no telemóvel — ícone na grelha de apps, ecrã de entrada, PWA instalada — e ser reconhecível a 16 px sem virar um pictograma de ginásio genérico.

Isto **não** é um restyling da UI. A interface já existe (tema escuro, tipografia Inter, grelha 8 px). A identidade pode dialogar com essa UI ou propor uma direcção de cor/símbolo que a UI depois adopte. Paleta, glow e vermelho actuais da interface **não** são a marca a preservar.

---

## 2. O produto, em uma frase

Um sítio privado, rápido e sem julgamento para marcar o dia: treinei, bebi água, pesei-me — e, se a pulseira sincronizou, ver passos, calorias, sono e pulso.

**Promessa (já em produção):** *Hábitos, sem julgamento.*

**Não é:** app de dieta com calorias, rede social de treino, coach, wearable brand, nem diário de “escapadas”. O nome histórico é Diet Tracker / dtracker; o produto deixou de ser sobre culpa alimentar. A identidade deve reflectir o que a app **é agora**, não o nome antigo.

---

## 3. Quem usa

Um único utilizador adulto, no Brasil, telemóvel sempre à mão (Android, HyperOS, PWA instalada + um APK sidecar só para ler a pulseira).

Abre a app várias vezes por semana, muitas vezes em segundos: treino acabou, bebeu água, subiu à balança, quer ver se a sequência continua. Não partilha ecrãs. Não compete com amigos. Não precisa de parecer “fitfluencer”.

A marca fala a essa pessoa — directa, adulta, sem palco.

---

## 4. O que a app realmente faz (domínio)

Quatro pilares, todos no mesmo dia:

| Pilar | O que é | O que não é |
| --- | --- | --- |
| Exercício | Toque manual: “treinei hoje” + uma linha de texto. Alimenta **sequência** (dias consecutivos) e o calendário. | Não é o GPS da corrida. Não é o treino automático da pulseira. |
| Água | Registo rápido (“Bebi água”). | Não é meta de ml nem anel de hidratação. |
| Peso | Um número por dia, tendência em gráfico, calendário de kg. Verde = peso a descer (sucesso pessoal, não “emagrece já”). | Não é IMC, não é “antes/depois”. |
| Pulseira | Passos, kcal, sono (leve / fundo / sesta), pulso, sessões da band (corrida, bicicleta, outro). Métrica em falta diz **sem dados** — nunca inventa `0`. | Não mistura com o 💪 manual. Não é a 5.ª tab. |

A home abre **no dia**. Hierarquia: data → peso e sequência → quatro quadrantes da pulseira → log. Números são de primeira classe: lêem-se sem clicar. Calendário mostra o ritmo do mês, não um heatmap de culpa.

Dois “treinos” coexistem: o hábito que a pessoa declara, e o que a band gravou. A marca **não** deve colapsar nisto num único símbolo de haltere ou de relógio.

---

## 5. Personalidade

Se a marca fosse uma pessoa: alguém que anota o dia à noite, sem discurso, e volta amanhã.

| É | Não é |
| --- | --- |
| Honesta | Motivacional (“no pain no gain”, “beast mode”) |
| Privada | Social, partilhável, com ranking público |
| Rápida, densa, mobile | Dashboard de desktop, wellness spa |
| Consistência ao longo do tempo | Performance, PRs, medalhas baratas |
| Calma com números claros | Clínica, hospitalar, “health tech” fria |
| Adulta | Kawaii, mascote, streak-shame |

**Tom verbal (para o wordmark e lockups):** português do Brasil, curto, factual. Kickers na app: *Hoje*, *Hábitos*, *Pulseira*. Acções: *Treinei*, *Bebi água*, *Salvar*, *Sincronizar*. Empty copy honesta. Zero julgamento, zero ironia pesada.

**Atributos a atingir (3 a 5, não 12):** consistência · clareza · privacidade · ritmo · densidão.

---

## 6. Nome e lockup

- **Nome de produto em UI / metadados:** Diet Tracker  
- **Nome curto / repo / URL:** dtracker (`dtracker-six.vercel.app`)  
- **Como aparece no ecrã de entrada hoje:** “Diet” + quebra de linha + “Tracker”, com kicker *Hábitos, sem julgamento*

O designer **pode e deve** propor:

1. Wordmark `dtracker` (preferível para ícone e fala rápida)  
2. Wordmark `Diet Tracker` (mais formal, landing)  
3. Relação entre os dois (mesmo desenho, dois comprimentos)

Não resolver o rebranding do nome neste briefing — mas **não** ilustrar “dieta” (folha, prato, fita métrica na cintura, “cheat meal”). Se o símbolo precisar de metáfora, que venha de **ritmo / dia / hábito / corpo em movimento no tempo**, não de restrição alimentar.

---

## 7. Território visual — liberdade e recusas

### Pode explorar

- Marca que funciona a 1 cor, fundo claro **e** fundo muito escuro (a PWA é dark-first).  
- Geometria, lettermark, símbolo abstracto, marca-sinal.  
- Relação com calendário, sequência, pulso, ciclo do dia — se for subtil.  
- Tipografia de marca distinta da Inter da UI (a UI pode continuar Inter).  
- Família: PWA (produto) vs sidecar Android (ferramenta; hoje chama-se “HC Dump” — fora do foco, mas o ícone da PWA não pode parecer o da Xiaomi/Mi Fitness).

### Recusar de propósito

Não usar, não citar, não “dar um twist”:

- Qualquer ícone **já usado** neste produto (letterforms anteriores, coração, halteres cruzados, combinações coração+peso, marcas tipo “DT” em losango, etc.). Folha em branco.  
- Pictogramas de catálogo: haltere, coração anatomico, sneaker, flame streak, anéis tipo Activity, balança sozinha, gota sozinha.  
- Estética Netflix / ingresso / evento (a UI actual herdou um vermelho daí; **não** é a identidade).  
- MyFitnessPal, Strava, Nike Run Club, Whoop, Apple Fitness+ como “parecido com”.  
- Corpo sarado, before/after, neon gym, carbon fiber, camo.  
- Mascote, 3D gloss, gradiente arco-íris, glassmorphism pesado.  
- Cruz vermelha / estética médica.

### Referências de *atitude* (não de look)

Apps que tratam o dia com respeito e pouca encenação: um caderno bem composto; um relógio de pulso discreto; sinalética boa. O contrário de um poster de box.

Moodboard: o designer propõe 8–12 referências **depois** de ler isto — não copiar um mood pré-feito da equipa.

---

## 8. Onde a marca vive (superfícies)

Tudo mobile-first. Desktop é residual (a app tem `max-width` de telemóvel).

| Superfície | Tamanho / nota | Prioridade |
| --- | --- | --- |
| Ícone PWA / Android | 192 e 512 px; versão **maskable** com zona segura ~80% (Android corta cantos / círculo / squircle) | P0 |
| Apple touch | 180×180, fundo opaco (não transparência) | P0 |
| Favicon | 32 / 48, legível a 16 px | P0 |
| Ecrã de entrada | Wordmark + kicker + botão “Entrar com Google” sobre fundo escuro | P0 |
| Splash / theme | `themeColor` da PWA; status bar translúcida preta | P1 |
| Open Graph | Card 1200×630, locale `pt_BR`, pouco texto | P1 |
| Dentro da app | Canto / settings / empty states — uso mínimo; a UI já é densa | P2 |
| Sidecar APK | Fora deste briefing (app técnica). Só: a PWA tem de se distinguir na grelha ao lado de Mi Fitness e de um segundo ícone nosso. | contexto |

Fundo de ícone: assumir que o telemóvel do utilizador é escuro e cheio de apps vermelhas/laranja de fitness chinês. Distinção na grelha vale mais do que “parecer fitness”.

---

## 9. Restrições técnicas (não negociáveis)

- **Legível a 16 px.** Se o símbolo precisa de veias, dentes de engrenagem ou dois objectos cruzados, falha.  
- **Maskable:** nada importante nos 10% da margem. Testar círculo, squircle e rounded-rect.  
- **Uma cor + fundo.** Tem de aguentar: 1 tinta, invertido, e fundo `#000` / off-black.  
- **Sem fotografia, sem emoji, sem ícone Phosphor recortado.** Marca original.  
- **Acessível:** contraste do wordmark sobre o fundo real da landing (hoje off-black).  
- Entrega em **SVG** (marca e wordmark) + PNG nos tamanhos acima, mais um PDF/PNG de apresentação.

A UI actual usa Inter, raios 8–16 px, superfícies `#0B0B0C` / `#18181A`, acento de acção `#E50914` separado do vermelho de erro. O designer **não** tem de herdar este vermelho. Se propuser outra cor de marca, indicar como o CTA da app poderia seguir (um swatch, não um design system completo).

---

## 10. Entregáveis

1. **Direcção** — 2 ou 3 caminhos distintos (não 12 variações do mesmo). Cada um: 1 frase de conceito + 3 aplicações (ícone 512, ícone 32, landing).  
2. **Caminho escolhido (após alinhamento)**  
   - Símbolo  
   - Wordmark `dtracker` e `Diet Tracker`  
   - Lockup horizontal e stacked  
   - Versão a 1 cor e invertida  
   - Ícone de app (fundo + safe zone maskable)  
   - Favicon  
   - Paleta de marca (3–6 cores: fundo, tinta, acento, 1 semântica de sucesso se fizer sentido)  
   - Tipografia de marca (nome da família + justificação)  
3. **Folha de uso** — 1 página: fazer / não fazer (espaço, tamanho mínimo, fundo proibido, não distorcer).  
4. **Ficheiros** — SVG + PNG @1x/@2x nos tamanhos da tabela da secção 8.

Fora: motion de logo cinematográfico, guidelines de 40 páginas, merch, app store screenshots completos (podemos pedir depois).

---

## 11. Critério de sucesso

A identidade está boa se:

1. Na grelha do telemóvel, a 1 segundo, não se confunde com Mi Fitness, Google Fit, nem com um ícone de ginásio de pack.  
2. A 16 px ainda é um sinal, não um borrão.  
3. Alguém lê o kicker *Hábitos, sem julgamento* e o símbolo não contradiz (não grita, não culpa, não medicaliza).  
4. Serve exercício **e** água **e** peso **e** pulseira — não casa com um único pilar.  
5. O dono do produto consegue imaginar o mesmo mark daqui a dois anos, com mais gráficos de tendência, sem ter de redesenhar.

---

## 12. O que o designer não precisa resolver

- Nav de 4 tabs, componentes, gráficos empilhados de sono, copy de ecrãs.  
- Light mode (não existe).  
- iOS nativo / HealthKit.  
- Nome legal, domínio, app store listing.  
- Rebrand do sidecar “HC Dump”.

---

## 13. Materiais de contexto (opcional)

Se quiser ver o produto a funcionar: PWA em produção, mobile. Landing, home do dia, calendário, peso, detalhe da pulseira (`/health/…`), tendência 7/14 dias. Copy real em pt-BR. Não copiar o look da UI como identidade.

---

## 14. Formato da primeira entrega

Uma página de conceitos (PDF ou Figma) com os 2–3 caminhos, ícone grande + ícone pequeno + wordmark, e uma nota de 5 linhas por caminho: *porquê isto, porquê não é ginásio, como sobrevive no dark.* Sem mockups de ecrãs inteiros nesta ronda — o risco é desenhar UI em vez de marca.
