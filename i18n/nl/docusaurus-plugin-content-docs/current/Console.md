---
id: Console
title: Console Access
description: Access the EMS-ESP console via Telnet, USB Serial or the WebUI for advanced monitoring and command execution
---

# Console

De console geeft weer wat er gebeurt op de EMS-bus, in MQTT en in EMS-ESP zelf, en biedt de mogelijkheid om opdrachten uit te voeren. Het werkt als een Unix/Linux-shell. Er zijn drie manieren om het te openen:

| | Telnet | USB-serieel | WebUI |
| --- | --- | --- | --- |
| Waar | poort 23 | 115200 baud, druk op `CTRL-D` om het te openen | **Systeemlogboek**-pagina |
| Voordat je begint | Schakel **Telnet-console inschakelen** in op de [Application Settings](Configuring) | Sluit een USB-kabel aan | Schakel **Ontwikkelaarsmodus** in op de [Application Settings](Configuring#advanced) |
| Inloggen | Als WebUI-gebruiker, wanneer je verbinding maakt | Niet nodig. Gebruik `su` voor beheerdersrechten | Alleen voor WebUI-beheerders |

## Telnet

Gebruik een telnet-client zoals [PuTTY](https://www.putty.org/), of de client die in uw besturingssysteem is ingebouwd, bijvoorbeeld op [Windows](https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/telnet).

Van 3.10.0:

- Telnet is bij nieuwe installaties standaard uitgeschakeld. Bij bestaande installaties blijft de instelling ongewijzigd.
- Je logt binnen 60 seconden in met de gebruikersnaam en het wachtwoord van een WebUI-gebruiker. Beheerders krijgen direct beheerdersrechten.
- Na te veel mislukte inlogpogingen moet je even wachten voordat je het opnieuw kunt proberen.

Er kunnen maximaal twee mensen tegelijkertijd verbinding maken, en een sessie wordt na 10 minuten zonder invoer beëindigd. Telnet is niet versleuteld, dus gebruik het alleen op een netwerk dat je vertrouwt. Zie [Securing](Securing).

## USB-serieel

Sluit de EMS-ESP via een USB-kabel aan op een computer, open de seriële poort op 115200 baud en druk op `CTRL-D`.

Je kunt de opdrachten die geen beheerdersrechten vereisen meteen gebruiken. Voor de overige opdrachten typ je `su`. Vanaf 3.10.0 wordt gevraagd om de gebruikersnaam en het wachtwoord van een WebUI-beheerder. Vóór 3.10.0 werd gevraagd om het `su`-wachtwoord, dat standaard `ems-esp-neo` was. Dat wachtwoord en het `passwd`-commando bestaan niet meer.

## WebUI

Vanuit 3.10.0 kunnen beheerders consoleopdrachten invoeren onderaan de pagina **Systeemlogboek**. Je hebt hier altijd beheerdersrechten, dus er is geen `su`. Scheid meerdere opdrachten met `;`, bijvoorbeeld `show ems; show mqtt`. `log` heeft hier geen blijvend effect: gebruik het logniveau op de pagina zelf. Berichten van `watch` verschijnen in het logboek.

Commando's die om meer invoer vragen, zoals `set admin password` en `set wifi password`, werken hier niet. Gebruik daarvoor telnet of een USB-seriële verbinding.

## Beheerdersrechten \{#admin-rights\}

De prompt geeft aan of je beheerdersrechten hebt: `#` als dat het geval is, `$` als dat niet zo is. `help` geeft alleen een overzicht van de opdrachten die je kunt gebruiken.

## Commando's

### Voor iedereen

| Commando | Wat het doet |
| --- | --- |
| `help` | Geeft een overzicht van de beschikbare opdrachten |
| `exit` | Sluit de console |
| `log [level]` | Stelt het logniveau van deze consolesessie in, of geeft het weer als je het niveau weglaat. Zie [Log Levels](#logboekniveaus) |
| `show` of `show system` | Geeft de systeeminformatie weer |
| `show devices` | Geeft een overzicht van de EMS-apparaten |
| `show log` | Geeft de laatste logberichten weer |
| `show ems` | Geeft de status van de EMS-bus weer |
| `show values` | Geeft de waarden van alle apparaten en sensoren weer |
| `show mqtt` | Geeft de status van MQTT weer |
| `show commands` | Geeft een overzicht van alles wat je kunt gebruiken met `call` |
| `watch [off \| on \| raw \| unknown] [ID]` | Toont binnenkomende telegrammen. Zie [Monitoring the EMS traffic](#het-ems-verkeer-monitoren) |
| `su` | Geeft je beheerdersrechten. Alleen via USB-serieel |

### Voor beheerders

| Commando | Wat het doet |
| --- | --- |
| `call [device] [command] [data] [id]` | Voert een opdracht uit, bijvoorbeeld om een waarde te wijzigen. Zie [Commands](Commands) |
| `read <device ID> <type ID> [offset] [length]` | Vraagt een telegram op bij een apparaat. De ID’s zijn hexadecimaal, de offset en de lengte zijn decimaal |
| `show users` | Geeft een overzicht van de gebruikers en of ze beheerders zijn |
| `scan` | Wist de lijst met EMS-apparaten en detecteert ze opnieuw |
| `restart [partition name]` | Start EMS-ESP opnieuw op, vanaf een andere partitie als je de naam ervan opgeeft |
| `wifi reconnect` | Maakt opnieuw verbinding met het netwerk |
| `set admin password` | Wijzigt het wachtwoord van de gebruiker `admin`, of voegt die gebruiker toe als deze nog niet bestaat. Hierdoor wordt de gebruiker overal uitgelogd `admin` |
| `set hostname <name>` | Wijzigt de hostnaam en maakt opnieuw verbinding met het netwerk |
| `set wifi ssid <name>` | Wijzigt het wifi-netwerk en maakt opnieuw verbinding |
| `set wifi password` | Wijzigt het wifi-wachtwoord en maakt opnieuw verbinding |
| `set board_profile <name>` | Wijzigt het profiel van het bord en **start EMS-ESP opnieuw op**. Een verkeerd profiel kan ervoor zorgen dat de EMS-bus of Ethernet niet meer werkt |
| `set bus_id <device ID>` | Wijzigt de EMS-bus-ID van EMS-ESP: `0A`, `0B`, `0D`, `0E`, `0F` of `49` in `4D` |
| `set tx_mode <n>` | De Tx-modus wijzigen |

## Logboekniveaus

Van de laagste naar de hoogste uitvoer zijn de niveaus `off`, `emerg`, `alert`, `crit`, `err`, `warning`, `notice`, `info`, `debug`, `trace` en `all`.

- `log debug` biedt uitkomst wanneer een commando of actie niet doet wat je verwacht.
- `log all` toont ook alle telegrammen.

Het niveau geldt alleen voor deze sessie. Telnet begint elke keer dat je verbinding maakt bij `info`.

## Toetsen

Deze werken via Telnet en USB-serieel. Niet elk terminalprogramma geeft de functietoetsen door.

| Legenda | Wat het doet |
| --- | --- |
| `TAB` | Voltooit de opdracht |
| Pijltjes omhoog en omlaag | Blader door de vorige opdrachten |
| `CTRL-U` of `CTRL-C` | Wist de regel |
| `CTRL-W` | Verwijdert het laatste woord |
| `CTRL-D` | Sluit de console |
| `F1` | `help` |
| `F2` | `show values` |
| `F3`, `F4`, `F5` | `log notice`, `log info`, `log debug` |
| `F6`, `F7`, `F8` | `watch off`, `watch on`, `watch raw` |
| `F9` | `call system info` |
| `F10` | `call system settings` |
| `F11` | Vult `call system send "0B "` aan, zodat je de rest van een onbewerkt telegram kunt typen om te verzenden |
| `F12` | `log debug; watch raw` |

## Voorbeelden

### Een commando aanroepen om waarden te wijzigen

`call` vereist beheerdersrechten. Hiermee wordt de temperatuur van de thermostaat ingesteld op 20 graden:

```sh
ems-esp:# call thermostat seltemp 20
```

Om de waarde af te lezen, laat je het getal weg:

```sh
ems-esp:# call thermostat seltemp
```

`call thermostat commands` geeft een overzicht van alle bedieningsopdrachten van de thermostaat.

### Waarden van apparaten weergeven

```sh
ems-esp:$ show values
```

### Het EMS-verkeer monitoren

Gebruik `watch` om de EMS-telegrammen te bekijken zodra ze binnenkomen:

| Commando | Wat het weergeeft |
| --- | --- |
| `watch on` | Alle telegrammen, gedecodeerd en zonder de CRC-byte |
| `watch on <ID>` of `watch <ID>` | Alleen telegrammen die aan deze ID voldoen |
| `watch raw` | De ruwe bytes zoals deze via de EMS-bus worden verzonden, inclusief de CRC-byte |
| `watch raw <ID>` | De ruwe bytes van telegrammen die overeenkomen met deze ID |
| `watch unknown` | Alleen telegrammen die EMS-ESP nog niet kent |
| `watch off` | Stopt met kijken |

De ID is een hexadecimale apparaat-ID, zoals `08` voor de ketel, of een ID van het telegramtype.

![Console](/media/screenshot/console3.png)
