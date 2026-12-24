---
id: Upgrading
title: Upgrading the firmware
description: How to upgrade EMS-ESP to a new version, go back to an older one, use custom builds, and what firmware rollback does
---

# Upgrading the firmware

When upgrading or downgrading between EMS-ESP versions, EMS-ESP will handle any migrations of the settings to maintain compatibility with the new version installed. Going back from 3.10.0 to an older version is the exception, see [Going back to an older version](#going-back-to-an-older-version).

Always read the [ChangeLog](Version-Release-History.md) for the release notes and notes of any breaking changes before upgrading.

## Upgrading to 3.10.x

import { ComingSoon } from '@site/src/components/LatestReleases';

<ComingSoon version="3.10.0" />

:::warning[No factory reset needed]

When you install a 3.9.0 or higher development build from the Web UI of a 3.8.x version, the dialog says the upgrade requires a factory reset. This is not the case, so ignore that part of the message. Your settings are kept and migrated. Upgrading to 3.10.0 doesn't show this message.

Also note that the MAC Address will change, and the DHCP-assigned IP address will likely also change. Use the mDNS (`name.local`) or your router to find the new address.

:::

Before you upgrade:

1. **Make a System Backup** in Settings > Download/Upload. After the upgrade, passwords are stored hashed and older versions can't read them, so going back to 3.8.x or 3.9.x needs this backup.
2. **Note which integrations use the API**, such as Home Assistant REST sensors, Prometheus, Node-RED, dashboards or scripts, including ones that only read values without a token. After the upgrade every call to `/api` needs an API key, and access tokens stop working.

After the upgrade:

1. **Set new passwords if you still use the factory ones.** An admin who signs in with a factory password must set a new admin password before the Web UI can be used, plus a new access point password if no WiFi network is set.
2. **Create an API key for each integration** in Security > API Keys and send it as `Authorization: Bearer <key>`. Pick "Read" for integrations that only read values, "Read and Write" for ones that change settings or values. To read a value in a browser, open the `/api` address and sign in when the browser asks.
3. **Check what guest users can do.** Only admins can change the Scheduler, Commands, Profiles, Alerts, Spot Price, Custom Entities and Modules. Commands and Profiles from before the upgrade (or with "Guests may run" ticked) can still be run by guests; for new ones, tick that option if they should.
4. **Check the Scheduler and Commands for entries you didn't create.** Before 3.10.0, guest users and calls without a token could add them, and they are kept by the upgrade. Scheduler entries run with admin rights. Delete anything you don't recognise, and untick "Guests may run this command" on Commands guests don't need.

### Home Assistant

Entities that Home Assistant gets through MQTT Discovery keep working, nothing needs to change for them. Only the parts of your configuration that call `/api` directly, such as `rest` sensors and `rest_command`, need an API key:

1. In Security > API Keys, create a key for Home Assistant. Pick "Read" if you only use `rest` sensors, "Read and Write" if you also use `rest_command` to change values.
2. Add the key as a header to every `rest` sensor and `rest_command` that calls EMS-ESP, also the ones that only read:

   ```yaml
   headers:
     authorization: 'Bearer emsesp_...'
   ```

3. Remove any `?access_token=...` from the URLs, a token in the URL no longer works.
4. Restart Home Assistant, or reload the REST entities.

See [Home Assistant](Home-Assistant.md#reading-a-value-via-the-api) for full examples.

### ioBroker

Use version 7.0.10 or newer of the [ioBroker ems-esp adapter](https://github.com/tp1de/ioBroker.ems-esp). Its author advises not to install that version before EMS-ESP itself is on 3.10.0.

1. In **Settings > Security > API Keys**, create a "Read and Write" key for ioBroker.
2. Update the adapter.
3. Paste the key into **EMS-ESP access token** in the adapter settings, replacing the old access token.
4. Save and restart the adapter instance.

If you stay on version 7.0.8 or older, the adapter doesn't send the key when it reads values. Then also change the EMS-ESP address in the adapter settings to include the key, for example `http://iobroker:emsesp_...@192.168.1.10`. The name before the `:` can be anything.

You don't need to upload your backup after the upgrade. Keep it in case you want to go back to 3.8.x or 3.9.x. The full list of breaking changes is in the [ChangeLog](Version-Release-History.md).

## Going back to an older version \{#going-back-to-an-older-version\}

From 3.10.0, passwords are stored hashed. Older versions read the stored hash as if it were the password itself, so after going back to 3.8.x or 3.9.x your usual password no longer works.

### 1. Install the older version

Download the `.bin` for your board from the [release page](https://github.com/emsesp/EMS-ESP32/releases) and upload it in **Settings > EMS-ESP Firmware**, or in the [Recovery App](Recovery-App.md). Versions before 3.10.0 aren't signed, so EMS-ESP says "This is not an official EMS-ESP build": click "Install anyway", see [Official and custom builds](#official-and-custom-builds). You can also flash it over USB with the [EMS-ESP Flasher](https://github.com/emsesp/EMS-ESP-Flasher).

### 2. Sign in again

**With the System Backup you made before upgrading.** It must be one made on 3.8.x or 3.9.x. A backup made on 3.10.0 doesn't help, as it has no passwords or only the hashed ones.

1. Do a factory reset. You can't sign in to the Web UI yet, so use one of these:
   - on 3.9.x with the [Recovery App](Recovery-App.md) (16MB boards): Recovery App 1.1.0 stays installed when you go back and still accepts your usual admin password. Hold the GPIO button for about 10 seconds to start it, sign in and click **Factory Reset**.
   - on 3.8.x: hold the GPIO button for about 10 seconds, which does the factory reset straight away.
   - the serial console: `su` with the password `ems-esp-neo` (see below), then `call system format`.
2. Connect to the EMS-ESP access point, sign in with the factory `admin` user and password `admin`, and upload the backup in Settings > Download/Upload.

**Without that backup, or to keep your settings without a factory reset**, sign in with the serial console over USB, see [Console](Console.md):

1. Connect to the serial console at 115200 baud, press CTRL-D and type `su`. The password is `ems-esp-neo`, as 3.10.0 removed the Super User password from the settings.
2. Type `show users`. Each user's password is shown as a long text starting with `$pbkdf2-sha256$`.
3. Sign in to the Web UI with that username and the whole text as the password, from `$pbkdf2-sha256$` to the end. Copy and paste it, it's about 120 characters.
4. In Security > Users, set a new password for each user, and in Security > Settings change the Super User password, as `ems-esp-neo` is publicly known.

Otherwise a factory reset gets you back in, but removes all settings.

### 3. Reconnect your integrations

Older versions don't have API keys. Integrations such as Home Assistant REST sensors, Node-RED or scripts need an access token again: in Security > Users, click the key icon next to a user and use that token instead of the API key. Create the tokens after changing the Super User password, as changing it makes the existing tokens stop working.

:::warning[Older versions have known security issues]

Versions before 3.10.0 have the security issues fixed in 3.10.0. Only go back if you need to, turn off telnet, and upgrade again as soon as you can.

:::

## Official and custom builds \{#official-and-custom-builds\}

From 3.10.0, EMS-ESP checks whether firmware is an official build when you upload a firmware file in the Web UI, install a version from the Web UI's version list or upload in the Recovery app. Official releases and development builds from [GitHub](https://github.com/emsesp/EMS-ESP32/releases) are signed by EMS-ESP and install straight away. The EMS-ESP Firmware page shows "Official build" next to the version.

Anything else is a custom build, for example one you built yourself, a community build, a version older than 3.10.0, or a filesystem image. The Web UI then says "This is not an official EMS-ESP build" before anything is installed. Click "Install anyway" to install it, or leave it if you didn't expect this. The EMS-ESP Firmware page then shows "Custom build".

Only install a custom build if you trust where it came from. If you expected an official build, the file may have been changed or damaged, for example by a browser or download manager. Download it again from the release page.

Flashing over USB with the [EMS-ESP Flasher](https://github.com/emsesp/EMS-ESP-Flasher) or esptool isn't checked.

If you build your own firmware, see [Installing your own build](https://github.com/emsesp/EMS-ESP32/blob/dev/CONTRIBUTING.md#installing-your-own-build).

## Why am I asked for my password again? \{#why-am-i-asked-for-my-password-again\}

From 3.10.0, the Web UI asks for your password again before changes that could take over or lock you out of the device:

- uploading or installing firmware, also the Recovery app, and switching to the other firmware partition
- restoring a backup, or downloading one with passwords and keys
- a factory reset
- adding, changing or removing users and passwords, and creating or revoking API keys
- turning on CORS, adding allowed host names, or turning on telnet

Once entered, you aren't asked again for 5 minutes on that browser. Signing in again or restarting EMS-ESP ends this.

Scripts that make these changes with a Web UI sign-in get HTTP status 428. They need to send the password first with `POST /rest/confirmPassword` and the body `{"password":"..."}`, using the same token. Integrations with API keys and MQTT are not affected.

## Installing firmware from a URL

From 3.10.0, firmware can only be installed from a URL of an EMS-ESP release on GitHub, starting with `https://github.com/emsesp/EMS-ESP32/releases/`. The Web UI's version list always uses these. For any other file, download it and upload it in the Web UI instead.

## Firmware rollback \{#firmware-rollback\}

From 3.9.1, a newly installed firmware is only kept once it has run for 2 minutes. If it crashes or restarts before then, the gateway goes back to the firmware it ran before. If there is none, boards with the [Recovery App](Recovery-App.md) start the Recovery App instead. This works on all boards, also the 4MB ones, as EMS-ESP always has two firmware partitions (`app0` and `app1`).

It applies to firmware installed while EMS-ESP or the Recovery App is running: uploading a file in the Web UI, installing a version from the Web UI's version list, or uploading in the Recovery App. Flashing over USB with the [EMS-ESP Flasher](https://github.com/emsesp/EMS-ESP-Flasher) or esptool isn't checked, that firmware is kept straight away.

Any restart in the first 2 minutes counts, also clicking Restart yourself, so wait until the firmware is confirmed. There are two exceptions:

- when EMS-ESP migrates the settings from an older version and restarts to apply them, it keeps the new firmware first
- when you install another firmware in the first 2 minutes, the one that is running is kept first

The System Log shows what happens:

| Message                                                            | Meaning                                                                                   |
| ------------------------------------------------------------------ | ----------------------------------------------------------------------------------------- |
| `New firmware, it will be confirmed after running for 120 seconds` | shown at startup, the new firmware is on trial                                            |
| `New firmware confirmed as working`                                | the 2 minutes have passed, the firmware is kept                                           |
| `Firmware in partition app1 failed to start and was rolled back`   | the firmware in `app1` (or `app0`) didn't last 2 minutes, the gateway went back to the other one |

The check is done by the bootloader, the small program at the start of the flash that picks which firmware to start. Installing firmware from the Web UI never replaces the bootloader, only flashing over USB does. Gateways that were flashed over USB with 3.9.0 have a bootloader without rollback. They keep working normally, but a failed update isn't rolled back. If you don't see the first message after installing a new firmware from the Web UI, flash 3.9.1 or newer over USB once to get a bootloader with rollback.

After the firmware is confirmed, EMS-ESP keeps an eye on crashes: on boards with the Recovery App, it starts the Recovery App after crashing 5 times in a row, see [When it starts](Recovery-App.md#when-it-starts).
