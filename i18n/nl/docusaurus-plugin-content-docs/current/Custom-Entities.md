---
id: Custom-Entities
title: Aangepaste entiteiten
description: Add your own entities that read or write values in a specific EMS telegram
---

# Aangepaste entiteiten

Aangepaste entiteiten vormen een geavanceerde en krachtige manier om EMS-ESP uit te breiden door eigen EMS-entiteiten toe te voegen die gegevens uit een specifiek EMS-telegram halen. Dit is handig wanneer EMS-ESP een specifieke entiteit nog niet ondersteunt, of wanneer u gegevens wilt halen uit een telegram dat nog niet wordt ondersteund. Een andere veelvoorkomende toepassing is het opsporen van fouten of het observeren van specifiek gedrag bij het wijzigen van parameters op een EMS-apparaat.

Een moderne warmtepomp kan bijvoorbeeld beschikken over nieuwe functies die niet in EMS-ESP zijn opgenomen. In dat geval zou u de `watch`-opdracht gebruiken om het inkomende EMS-verkeer te bekijken, in combinatie met het handmatig aanpassen van specifieke parameters. Zodra u het specifieke telegram en de offset hebt gevonden, maakt u een aangepaste entiteit aan om het type nauwkeurig af te stemmen en de waarde te verifiëren. Vervolgens vraagt u aan om dit op te nemen in de volgende update van EMS-ESP.

![Web](/media/screenshot/web_customentities.png)
