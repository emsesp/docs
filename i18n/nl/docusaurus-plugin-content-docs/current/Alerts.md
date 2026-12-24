---
id: Alerts
title: Alerts
description: Threshold rules that notify by email, MQTT or webhook when a value crosses a limit
---

# Waarschuwingen

import { ComingSoon } from '@site/src/components/LatestReleases';

<ComingSoon version="3.10.0" />

Waarschuwingen houden een live waarde in de gaten en geven een melding wanneer deze een drempelwaarde overschrijdt (en eventueel wanneer deze weer binnen de drempelwaarde komt). Ze zijn bedoeld om waarden **in de gaten te houden**, niet om instelwaarden in te stellen. Gebruik de [Scheduler](Scheduler) of een [Profile](Profiles) als je automatisering wilt die waarden wijzigt.

Geïntroduceerd in **3.10.0**. Dit staat los van de hardware [Alert Modules](Other-Modules#alert) (bijvoorbeeld EM10) op de EMS-bus.

## Beperkingen

- Maximaal **16** regels
- Elke regel: entiteitspad + operator (`<`, `<=`, `>`, `>=`, `==`, `!=`) + drempelwaarde
- Optionele **hysterese** (voor numerieke vergelijkingen) en **afkoelperiode** in minuten (opnieuw melden terwijl de trigger nog actief is)
- Een melding versturen bij **activering**, **herstel** of **beide**

## Webinterface

Open **Modules → Waarschuwingen** (alleen voor beheerders).

1. Voeg een regel toe met een duidelijke naam (bijvoorbeeld `room_cold`)
2. Stel de entiteit (bijvoorbeeld `thermostat/hc1/currtemp`), de operator en de drempelwaarde in
3. Kies kanalen: **e-mail** (hiervoor is SMTP nodig in de systeeminstellingen), **MQTT-bericht** (`system/message`), and/or een gedeelde HTTPS **webhook**
4. Stel desgewenst een aangepaste berichttekst in voor trigger/restore

De webhook-URL wordt gedeeld voor alle meldingen waarbij het webhook-kanaal is ingeschakeld.

## Kanalen

| Kanaal | Gedrag |
| ------- | --------- |
| E-mail | Gebruikt de bestaande SMTP-instellingen |
| MQTT-bericht | Wordt gepubliceerd via `system/message` (wordt ook naar het logboek gestuurd) |
| Webhook | HTTPS POST JSON: `event` (`triggered` / `restored`), `name`, `entity`, `op`, `threshold`, `value`, `device`, `ts` |

Je kunt een regel of een kanaal vanuit de webinterface testen zonder te wachten op een echte trigger.

## MQTT en Home Assistant

- De geaggregeerde status wordt gepubliceerd in `alerts_data` (elke waarschuwingsnaam → on/off)
- Als MQTT Home Assistant-detectie is ingeschakeld, wordt elke melding een **binary_sensor** (`on` = geactiveerd, `off` = inactief) onder het apparaat `alerts`

## Voorbeeld

Binnentemperatuur onder 15 °C, hysterese 1 °C → e-mail + MQTT bij activering en herstel:

- Entiteit: `thermostat/hc1/currtemp`
- Operator: `<`
- Drempelwaarde: `15`
- Hysterese: `1`
- Melding bij: beide
- Kanalen: e-mail, MQTT-bericht

## Tips

- Waarschuwingen vervangen geen voorwaarden in de Scheduler die waarden opslaan
- Houd namen kort en uniek — ze worden MQTT-sleutels en HA-entiteits-ID's
- De afkoelperiode is handig voor herinneringen van het type ‘nog steeds slecht’; laat deze op 0 staan als je alleen meldingen van Edge wilt ontvangen
