# Spike: dados da Mi Band 9 / Mi Fitness no dtracker

**Status:** Research (caminho B escolhido)  
**Created:** 2026-12-18  
**Updated:** 2026-12-18 — decisão: **Health Connect** (ver `.specs/spikes/health-connect.md`)  
**Device:** Xiaomi Smart Band 9 + app **Mi Fitness** (Xiaomi Wear)  
**Constraint:** dtracker é PWA (Next.js), não app nativa Android/iOS

---

## Conclusão em uma frase

Não existe API pública da Xiaomi para a Band 9. **Decisão (2026-12-18):** seguir **Health Connect (Android)** — spike dedicado em `health-connect.md`. CSV fica como backfill opcional; cloud Xiaomi reversa, Fit REST e BLE ficam fora.

---

## Como os dados fluem hoje

```
Mi Band 9  --BLE/SPP autenticado-->  Mi Fitness (telefone)
                                        |
                    +-------------------+-------------------+
                    |                   |                   |
             Xiaomi Cloud         Health Connect        Apple Health
             (conta Xiaomi)       (Android, on-device)  (iOS, on-device)
                    |
             export CSV (privacy center)
```

A Band 9 **não** se liga a Zepp Life. Modelos novos (8/9/10) usam só Mi Fitness. O protocolo no rádio mudou para **SPPv2** (Bluetooth Classic / protobuf), não as características BLE antigas da Mi Band 4–7.

---

## Caminhos possíveis (rankeados para o dtracker)

### A — Export oficial CSV (backfill) — **não nesta fatia**

Xiaomi documenta o download da cópia dos dados na nuvem:

1. Ligar **Sync with the cloud** no Mi Fitness (`Profile → Settings`).
2. [account.xiaomi.com](https://account.xiaomi.com/) → Privacy → Manage Your Data → **Mi Fitness** → Download.
3. Ligar email, esperar o zip (minutos, não os 15 dias do texto legal).
4. ZIP com password no email + PDF `MiFitness_data_copy_guide.pdf`.

Ficheiros típicos (nomes `YYYYMMDD_<uid>_MiFitness_*.csv`):

| Ficheiro | Conteúdo relevante |
| -------- | ------------------- |
| `hlth_center_aggregated_fitness_data` | Passos, calorias, sono agregado, por dia |
| `hlth_center_fitness_data` | FC / energia / stress por minuto |
| `hlth_center_sport_record` | Treinos (Value = JSON: duração, distância, FC média) |
| `user_member_profile` | Altura, peso do perfil |

**Prós:** oficial, GDPR, sem reverse-engineering, dá histórico completo de uma vez.  
**Contras:** manual; não é sync contínuo; CSV de uma coluna + JSON em `Value`.  
**Encaixa no dtracker:** import pontual de **treinos** → entradas `exercise`; **peso** do perfil/série se existir; passos **não** são o modelo actual (exercício/água/peso).

Fonte: [KA-11566](https://www.mi.com/global/support/article/KA-11566/).

### B — Health Connect (Android) — **escolhido**

FAQ Xiaomi para Band 9: [KA-230357](https://www.mi.com/global/support/faq/details/KA-230357/)

1. Mi Fitness → Profile → Settings → **Sync with the cloud** ON.
2. Profile → **Third-party data** → Health / Health Connect → escolher métricas.

Métricas que costumam chegar (se as permissões de escrita estiverem ligadas):

- Passos, calorias, FC, sono (duração + estágios parciais)

Health Connect é **on-device**, SDK Android (Jetpack), Android 9+. **Não há API web.** Uma PWA no telemóvel **não** lê Health Connect.

Para o dtracker isto implica um destes:

1. Mini app Android (Capacitor/TWA) que lê Health Connect e faz POST para `/api/...`.
2. App ponte de terceiros (não controlar o pipeline).
3. Não fazer sync contínuo e ficar no CSV.

**Riscos conhecidos (comunidade 2026):** FC/sono deixam de sincronizar até reabrir o Mi Fitness; a app precisa de background sem restrições de bateria HyperOS.

Fonte plataforma: [Health Connect](https://developer.android.com/health-and-fitness/guides/health-connect).

### C — Apple Health (iOS)

Mi Fitness pode escrever FC, SpO₂ e sono para a Health app (o utilizador escolhe cada tipo). HealthKit também é só nativo. Mesma barreira da PWA.

### D — Google Fit REST — **não investir**

Alguns utilizadores da Band 9 encaminharam Mi Fitness → Google Fit → `fitness.googleapis.com` (passos, sono, FC). A **Google Fit REST API acaba no fim de 2026**; a Google diz que **não há substituto REST 1:1**. O sucessor cloud é a **Google Health API** (OAuth web), pensada para Fitbit/Google — **não está documentado** que dados Xiaomi a atravessem.

Não construir o dtracker em cima de Fit REST.

### E — Nuvem Xiaomi não-oficial (`hlth.io.mi.com`) — **fora de produção**

Existem clientes reverse-engineered (ex. [Jenwein/mifit](https://github.com/Jenwein/mifit), [Aaron-gx/mihealth-api](https://github.com/Aaron-gx/mihealth-api)): login QR, cookies `serviceToken`/`cUserId`, endpoints `get_fitness_data_by_time` / `get_sport_records_by_time`. Cobrem passos, FC, sono, treinos, SpO₂, stress, peso.

**Não usar no dtracker de produção:** ToS Xiaomi, tokens de conta inteira, protocolo RC4/assinatura que muda com o APK, risco de bloqueio da conta. Aceitável só como laboratório pessoal throwaway, nunca Server Action com credenciais do utilizador.

### F — Gadgetbridge / BLE directo — **não para a PWA**

[Gadgetbridge](https://gadgetbridge.org/gadgets/wearables/xiaomi/) marca Mi Band 9 como *mostly supported*. Pairing exige **token** extraído depois de emparelhar no Mi Fitness. Protocolo SPPv2, não Web Bluetooth simples. Substituiria o Mi Fitness no telemóvel; não cabe num browser.

---

## O que o dtracker poderia usar (mapeamento de domínio)

| Dado Mi Fitness | Conceito dtracker | Vale a pena? |
| --------------- | ----------------- | ------------ |
| Treino (`sport_record`) | `entries.type = exercise` | Sim — substitui o tap 💪 se houver sessão |
| Passos / calorias | Sem entidade hoje | Só se expandirmos o modelo |
| Sono / FC / SpO₂ / stress | Fora do produto actual | Fora de âmbito até haver RF |
| Peso na app Xiaomi | `weights` | Só se o utilizador pesar na Band/app; hoje o peso é manual em `/weight` |
| Escapadas da dieta | Não existe no dtracker | Feature removida |

---

## Plano do spike (experimentos, por ordem)

**Caminho activo: Health Connect** — HC-1…HC-2 e ponteiro HC-3 em `.specs/spikes/health-connect.md`. Persistência Turso + sync diário: `.specs/spikes/health-connect-persist.md`.

Inventário no telemóvel (Android) e smoke no Health Connect **antes** de qualquer app nativa. Dump CSV não é pré-requisito desta fatia.

Fora do spike: CSV em produção, Gadgetbridge, clientes `hlth.io.mi.com`, Fit REST.

---

## Critérios de aceite do spike

- [x] Documento com os caminhos A–F e fontes oficiais
- [x] Recomendação escrita: **Health Connect** (`.specs/spikes/health-connect.md`)
- [x] Lista do que **não** vamos construir (BLE, Fit REST, cloud Xiaomi reversa; CSV só como backfill)
- [x] HC-1…HC-3 no telemóvel (tipos reais + read nativo; contrato em `.specs/spikes/health-connect-persist.md` — P-2…P-4 ainda abertos)

---

## Fontes

| Fonte | Tipo |
| ----- | ---- |
| [KA-230357 Band 9 third-party sync](https://www.mi.com/global/support/faq/details/KA-230357/) | Oficial Xiaomi |
| [KA-11566 export Mi Fitness](https://www.mi.com/global/support/article/KA-11566/) | Oficial Xiaomi |
| [Health Connect](https://developer.android.com/health-and-fitness/guides/health-connect) | Oficial Google |
| [Fit migration / deprecation 2026](https://developer.android.com/health-and-fitness/health-connect/migration/fit) | Oficial Google |
| [Google Health API setup](https://developers.google.com/health/setup) | Oficial Google |
| [Gadgetbridge Xiaomi / Band 9](https://gadgetbridge.org/gadgets/wearables/xiaomi/) | OSS |
| [Gadgetbridge PR #4118 SPPv2](https://codeberg.org/Freeyourgadget/Gadgetbridge/pulls/4118) | OSS |
| [Jenwein/mifit](https://github.com/Jenwein/mifit) | Não-oficial, só referência de laboratório |
