# Spike: Health Connect → dtracker (Mi Band 9)

**Status:** In progress  
**Parent:** `.specs/spikes/mi-band-9-mi-fitness.md` · [#30](https://github.com/rafaelweiblen/dtracker/issues/30)  
**Decision:** caminho **B** — Health Connect (Android). CSV e cloud Xiaomi reversa ficam de fora desta fatia.  
**Created:** 2026-12-18

---

## Porquê este caminho

O dtracker é PWA: o browser **não** lê Health Connect. Mesmo assim é o único canal **oficial e contínuo** entre Mi Fitness e uma app nossa. Implica um **shell Android** (não TWA puro, não WebView sem plugin).

```
Mi Band 9 → Mi Fitness (escrita HC) → Health Connect (on-device)
                                              ↓
                                    app Android dtracker
                                    (Health Connect SDK)
                                              ↓
                                    POST /api/...  (sessão Auth.js)
                                              ↓
                                    Turso: entries / weights
```

iOS (Apple Health) fica para depois — o telemóvel do spike assume **Android**.

---

## O que ler (mínimo)

Só tipos que o dtracker já mostra. Não pedir sono/FC/SpO₂ nesta fatia (Play declara cada permissão).

| Health Connect | Permissão | Destino dtracker | Notas |
| -------------- | --------- | ---------------- | ----- |
| `ExerciseSessionRecord` | `READ_EXERCISE` | `entries` tipo `exercise` | Tipo + início/fim → descrição; **melhor match** |
| `WeightRecord` | `READ_WEIGHT` | `weights` | Só se o Mi Fitness escrever peso |
| `StepsRecord` | `READ_STEPS` | *ainda não há entidade* | Smoke test da ponte; não gravar até haver RF |

Histórico >30 dias: `READ_HEALTH_DATA_HISTORY`. Background: `READ_HEALTH_DATA_IN_BACKGROUND` — **não** no primeiro protótipo (sync ao abrir a app).

---

## Arquitectura do shell (recomendação do spike)

**Não** começar pelo plugin oficial Capacitor `@capacitor/health-fitness` para treinos: `getWorkoutData()` é **iOS only**; no Android rejeita `UNIMPLEMENTED`. O tipo nativo `ExerciseSessionRecord` existe no SDK Google, o plugin não o expõe.

Opções:

| Opção | Quando | Custo |
| ----- | ------ | ----- |
| **1. App Kotlin mínima** + Health Connect Jetpack, POST para a API do dtracker | Protótipo e produção pessoal (sideload) | Baixo; duas apps no telemóvel |
| **2. Capacitor** a carregar `https://dtracker-six.vercel.app` + **plugin nosso** Kotlin `readExerciseSessions` | Um ícone, PWA dentro do WebView | Médio |
| **3. Capacitor + `@capacitor/health-fitness`** só STEPS/WEIGHT | Se o experimento 1 mostrar que o Mi Fitness **não** escreve sessões de exercício | Só métricas agregadas |

**Escolha para o protótipo:** opção 1 (Kotlin throwaway) ou 2 se quisermos um único APK. Sideload; Play Console / health apps declaration **só** se publicarmos na Play.

Privacy policy URL `https://` obrigatória para o ecrã de permissões do Health Connect — mesmo em sideload.

---

## Experimentos (ordem)

### HC-1 — Ligar Mi Fitness → Health Connect (humano)

No telemóvel Android:

1. Mi Fitness → Profile → Settings → **Sync with the cloud** ON.
2. Profile → **Third-party data** → Health Connect → permitir pelo menos actividade / exercício / peso.
3. HyperOS: Mi Fitness sem restrição de bateria (senão a sync pára).
4. Abrir **Health Connect** → Data and access. Confirmar origem **Mi Fitness** em:
   - Activity → Steps
   - Activity → Exercise (sessões)
   - Body measurements → Weight (se existir)

**Estado (2026-12-18):**
- HC-1a: Mi Fitness **ligado** ao Health Connect (confirmado).
- HC-1b: utilizador reporta **dados só no Mi Fitness**, nada visível na app de saúde Google. Ligação ≠ escrita. Sem records no HC, HC-2 não tem o que ler. CSV **fora** desta fatia.

**Hipótese principal:** permissões de *write* do Mi Fitness desligadas, itens de sync não seleccionados (FAQ Xiaomi: Third-party → Health → escolher métricas), ou a olhar para Google Fit em vez de Health Connect → Data and access → tipo → *See all entries*. Bug conhecido: Mi Fitness só escreve para o HC **com a app aberta**; depois a sync morre.

**Done when:** lista “Mi Fitness escreve: X, Y, Z / não escreve: …” **no Health Connect** (não no Mi Fitness).

### HC-2 — Ler no SDK (protótipo)

App Android (Kotlin ou Capacitor+plugin) que:

- `getSdkStatus` / pede instalação do Health Connect se Android 9–13
- Pede **só** as permissões dos tipos confirmados em HC-1
- Lista os últimos 7 dias de records no ecrã (sem enviar à nuvem)

**Done when:** vemos no ecrã pelo menos um record cuja `dataOrigin` contenha o pacote do Mi Fitness (`com.xiaomi.wearable` / `com.mi.health` — confirmar no dispositivo).

### HC-3 — Decidir o contrato com o dtracker

Se HC-1 mostrar sessões de exercício: mapear `startTime` (data local) → `createEntry({ type: "exercise", description, date })`, com dedupe (`source=health-connect` + id do record).

Se só houver passos: **não** fingir exercício; ou RF nova (passos/dia) ou abortar treinos automáticos.

**Done when:** nota “importamos X; não importamos Y” + esboço do endpoint.

Fora desta spike: Play Store, iOS, background sync, CSV, Gadgetbridge.

---

## Riscos

| Risco | Mitigação |
| ----- | --------- |
| Ligado ao HC mas **zero records** (só dados no Mi Fitness) | Write ON + itens seleccionados + abrir Mi Fitness; se continuar vazio, caminho B bloqueado neste dispositivo |
| Mi Fitness só escreve passos, não `ExerciseSessionRecord` | HC-1 decide; se for o caso, treinos automáticos não existem via HC |
| Sync Mi Fitness → HC só quando a app abre | Documentar; pedir ao user abrir Mi Fitness; background Xiaomi |
| Plugin Capacitor oficial sem workouts no Android | Plugin próprio ou Kotlin puro |
| Play rejeita permissões genéricas | Sideload pessoal; se Play: justificação por ecrã visível |
| Duplicar exercício (tap 💪 + HC) | Dedupe por origem + intervalo de tempo |

---

## Critérios de aceite

- [x] Decisão B registada (este doc)
- [x] HC-1a: Mi Fitness ligado ao Health Connect (confirmado pelo utilizador, 2026-12-18)
- [ ] HC-1b: tipos que o Mi Fitness **realmente** escreve (Steps / Exercise / Weight)
- [ ] HC-2: um read nativo com origem Mi Fitness
- [ ] HC-3: contrato dtracker ou “não há sessão de exercício no HC”

---

## Fontes

- [KA-230357](https://www.mi.com/global/support/faq/details/KA-230357/) — Band 9 + third-party
- [Health Connect get started](https://developer.android.com/health-and-fitness/health-connect/get-started)
- [ExerciseSessionRecord](https://developer.android.com/health-and-fitness/health-connect/experiences/workouts)
- [Play health declaration](https://developer.android.com/health-and-fitness/health-connect/publish)
- [@capacitor/health-fitness](https://capacitorjs.com/docs/apis/health-fitness) — workouts iOS only
