# QA Android — health days P1

Dispositivo: Xiaomi 15T, HyperOS 3, HC Dump sideload, PWA `https://dtracker-six.vercel.app`.

## Pré-requisitos

- [ ] PWA: login Google
- [ ] Ajustes → Ligar pulseira → copiar código (uma vez)
- [ ] HC Dump: colar código → Guardar
- [ ] 1. Pedir leitura Health Connect
- [ ] 1b. Pedir leitura em background
- [ ] 6. Bateria → Sem restrições (HC Dump e Mi Fitness)
- [ ] Mi Fitness ligado ao Health Connect

## Sync ao abrir

- [ ] Abrir HC Dump → `Auto (ao abrir) YYYY-MM-DD → HTTP 200` (sem `NetworkOnMainThreadException`, sem `127.0.0.1`)
- [ ] PWA home mostra cartão Pulseira (passos/sono/kcal ou “sem dados”, nunca 0 inventado)
- [ ] `/day` de um dia sincronizado mostra o mesmo cartão; 💪/água inalterados

## Worker

- [ ] 5. Testar worker em 2 min, app em segundo plano → notificação HTTP 200
- [ ] Uma noite: `daily23h HTTP 200` **sem** Mac, **sem** `adb reverse`

## Falhas

- [ ] Sem código / código revogado → HTTP 401 e notificação “abre a app”
- [ ] Passos e sono null → aviso para abrir Mi Fitness

Critério P-3 do spike: uma noite `daily23h` contra produção sem abrir o sidecar.
