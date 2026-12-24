---
title: Web interface
id: WebUI
description: Open the EMS-ESP web interface, and what the Dashboard, Devices, Modules, Status, Settings and Help pages show you.
---

# Web interface

The web interface (WebUI) is where you see your heating system and set up EMS-ESP. It runs on the gateway itself, so you don't need an app or an account.

:::note

This page describes the WebUI of 3.10.0. In older versions the menu and the pages look different.

:::

## Open it

1. Open `http://ems-esp` or `http://ems-esp.local` in a browser on a phone, tablet or computer on the same network. If that doesn't work, use the IP address, which you can find in your router. You can change the name in **Settings > Network**.
2. Sign in. For a new gateway, follow the [First time setup](Configuring.md#first-time-setup).

What you can do depends on the user you sign in with:

- An **admin** can change everything.
- A **guest** can view values, and run the Commands and Profiles that guests are allowed to run.

Admins add and change users in **Settings > Security**.

## Dashboard

This is the page the WebUI opens with. Home shows a card for each part of your heating system, such as the heating circuits, hot water, heat pump, energy use and faults. Which cards you see depends on your devices.

![Dashboard. Home, with a card for each part of the heating system.](/media/screenshot/web_home.png)

- Change the most used settings, such as the target temperature, on the card itself.
- Open the menu next to the cards to see all values of one part, for example the boiler.
- Use **Search** to find a value by its name.
- Star a value to add it to **Favorites**.
- Click the pencil to move or hide cards. This only changes the browser you're using.

## Devices

Every device on the bus, with all the values you can read or change.

![Devices. A boiler selected, with its entities listed.](/media/screenshot/web_devices.png)

## Modules

Extra functions of EMS-ESP. Guests only see Sensors.

| Page                                           | What it's for                                                     |
| ---------------------------------------------- | ----------------------------------------------------------------- |
| [Sensors](Sensors.md)                          | temperature sensors, and analog and digital inputs and outputs    |
| [Customizations](Configuring.md#customizing-entities) | rename devices and entities, or hide the ones you don't need |
| [Commands](Commands.md)                        | save commands to run by hand, or from the Scheduler, MQTT and API |
| [Profiles](Profiles.md)                        | change several settings in one go                                 |
| [Alerts](Alerts.md)                            | get a message when something needs your attention                  |
| [Spot Price](Spot-Price.md)                    | adjust the heating to the hourly electricity price                |
| [Scheduler](Scheduler.md)                      | run commands at a set time or on a condition                      |
| [Custom Entities](Custom-Entities.md)          | add values EMS-ESP doesn't know yet                               |

## Status

How the gateway is doing: the EMS bus, network, MQTT, time, memory and firmware version. Click an item for the details. The **System Log** is here too.

![Status. The system, live.](/media/screenshot/web_status.png)

## Settings

Everything you set up once, such as the board, the network, MQTT, users and API keys. This is also where you make a backup and update the firmware. [Configuring](Configuring.md) explains each page.

![Settings. Connectivity, system and maintenance.](/media/screenshot/web_settings.png)

**Settings > MQTT** has the broker, the topics and the discovery for Home Assistant. See [MQTT](MQTT.md).

![MQTT. Broker, topics, and discovery.](/media/screenshot/web_mqtt.png)

## Help

Links to the documentation and the community, and the information to add when you report a problem. See [Getting Support](Support.md).

## Language

The WebUI comes in fourteen languages: English, Bulgarian, Czech, German, French, Hungarian, Italian, Dutch, Norwegian, Polish, Slovak, Swedish, Turkish and Chinese. The firmware for 4MB boards only has English and German.

Click your username at the bottom of the menu to pick a language. This only changes the browser you're using. The language of the entity names in MQTT and the API is set in **Settings > Application**.
