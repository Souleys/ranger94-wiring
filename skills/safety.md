---
slug: safety
title: Safety
when_to_use: Any electrical test, battery disconnect, fuel work, hot engine, cooling fan, PCM probing, or a question about airbags or jumper wires.
tags: [safety, battery, fuel, fan, airbag, jumper, pcm, test-light]
---

# Safety

Put the relevant caution in the answer before the test steps.

## Battery and PCM

1. Disconnect the battery negative before unplugging the PCM, before resistance or continuity checks, and before removing a ground fastener.
2. Do not jumper wires across PCM circuits. A jumper can damage the PCM.
3. Do not probe PCM or EDIS signal pins with a test light. Use a DMM.
4. Reconnect the battery only after connectors are fully seated.

## Fuel, heat, and fans

1. Treat the fuel rail as pressurized until pressure is relieved by a method the verified data states. If that method is not in the data, say `not verified in this app's data` and still warn about spray, eyes, and ignition sources.
2. Keep sparks, the test light, and hot work away from fuel vapor.
3. A hot engine and the cooling fan can start with the key on or from temperature. Keep hands, clothing, and meter leads clear. Do not claim a fan-control pin unless the verified data lists it.

## Airbags

1. Search this app's verified data for airbag, SRS, or restraint information before saying whether the truck has an airbag.
2. This app's current verified data does not list an airbag system. Say that airbag equipment is `not verified in this app's data`. Do not state that the truck has no airbag, and do not state that it has one.
3. If later verified data describes an airbag, follow that data and do not probe airbag circuits.

## Log the reading

After the safe setup, log the reading with the key state that matches the caution, including `battery_disconnected` for resistance checks.
