---
id: Support
title: Getting Support
description: Find help and support for EMS-ESP through Discord, GitHub, and community resources
---
# Getting Support

If you are looking for EMS-ESP support, or have a question or suggestion, here are the options:

- If you're using a BBQKees gateway board and having trouble connecting it, go first to [BBQKees' EMS Gateway Documentation](https://bbqkees-electronics.nl/wiki/).
- Look through the [Troubleshooting](Troubleshooting.md) section for solutions to common problems.
- Try reaching out to the **EMS-ESP Community** on [Discord](https://discord.gg/GP9DPSgeJq). This is a good place for asking general questions and chatting with other users. You have a better chance of getting fast responses here.
- Search through existing **[GitHub issues](https://github.com/emsesp/EMS-ESP32/issues)**, both open and closed, as your issue may already be resolved.
- **Search** the [GitHub discussions](https://github.com/emsesp/EMS-ESP32/discussions) as you might find an answer to your question.
- As a last resort, **create** a [Problem Report](https://github.com/emsesp/EMS-ESP32/issues/new?template=bug_report.md) on GitHub following the guidelines below.

## Before you create a GitHub issue

Make sure you are using either the latest Stable or Development firmware version. Versions older than these are no longer supported, as we simply don't have the resources to support every version.

Users running BBQKees certified gateway boards get priority support. This is because they have a warranty and we want to make sure they get the best support possible. Users that have built their own EMS gateway boards or are using an unofficial clone circuit will get limited support, as in most cases we've found it's hardware related issues.

## What to include \{#what-to-include\}

:::warning

Issues without the System Information will be closed without investigation.

:::

1. **The System Information.** This shows us your firmware version, your settings without the passwords, and which EMS devices you have. Open **Help** in the WebUI, click **System Information** under "Report a problem" and attach the `system_info.json` file.
2. **The System Log**, if you can. Sign in as an admin, open **Status > System Log** and download the log. If the problem is with an EMS device, set the log level to TRACE first and wait until the problem happens again.
3. The problem you are experiencing.
4. The steps to reproduce the problem.
5. The expected behavior.
6. The actual behavior.

From 3.10.0 the Help page also shows a **short summary** of your system. Use **Copy** to paste it into a chat on Discord.

If the Help page doesn't work, open `http://ems-esp.local/api/system/info` in your browser and save what it shows. Use your own hostname or IP address if you changed it. From 3.10.0 the browser asks for your EMS-ESP username and password.
