---
id: Gateway-Certificate
title: Gateway certificate
description: What the gateway certificate of a BBQKees gateway means, how to ask for one and how to add it
---

# Gateway certificate

From EMS-ESP 3.10.0, a gateway made by BBQKees Electronics can have a certificate that shows it is genuine. EMS-ESP checks it on the gateway itself, without a network connection.

:::info[It is only a label]

EMS-ESP works the same with every status, also on boards you built yourself. You don't have to do anything.

:::

You can see the status in the Web UI under Status > Hardware:

| Shown as                             | Meaning                                                                                                                     |
| ------------------------------------ | --------------------------------------------------------------------------------------------------------------------------- |
| Verified BBQKees Gateway             | The certificate is valid and belongs to this gateway                                                                        |
| BBQKees Gateway (not yet registered) | The gateway has a BBQKees ID but no certificate, for example because it was sold before there were certificates             |
| Unverified hardware                  | Anything else, such as a board you built yourself or a gateway from another seller. It doesn't mean that something is wrong |

For questions about the hardware, contact the seller of the gateway. Anyone can [report a problem with the firmware](Support.md).

## Asking for a certificate

If your gateway shows "BBQKees Gateway (not yet registered)", you can ask for a certificate:

1. Sign in as admin and go to Status > Hardware. Copy the whole Hardware line, for example `BBQKees Electronics E32V2.2 rev.2.2/2024073`.
2. Click **Add** next to Gateway Certificate. Copy the MAC address shown there. If you don't see one, run `show system` on the System Log page and copy the "Base MAC Address".
3. Send the Hardware line, the MAC address and your order number to BBQKees Electronics, through their [contact page](https://bbqkees-electronics.nl/contact/).
4. You get one line of text back, which starts with `EMSESP-GW1|`. Add it as described below.

:::warning

Don't use the MAC address on the Network page. With Ethernet that is a different one, and the certificate would be refused.

:::

## Adding the certificate

Go to Status > Hardware, click **Add** next to Gateway Certificate, paste the whole line and click **Save**. The status changes to "Verified BBQKees Gateway" straight away.

You can also add it in the [Console](Console.md):

- as admin: `call system gatewaycert <certificate>`
- on the serial console over USB, without signing in: `set gatewaycert <certificate>`

A certificate only works on the gateway it was made for. If it is refused, check that you copied the whole line and that you sent the right MAC address.

The certificate is kept after a firmware update and a factory reset. It isn't part of a system backup, and after erasing the whole flash chip you have to add it again, so keep the line somewhere safe.
