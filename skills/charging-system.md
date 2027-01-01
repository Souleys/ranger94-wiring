---
slug: charging-system
title: Charging system
when_to_use: Battery goes dead, charge lamp is on, voltage is low or high, or a check of the alternator, regulator, fusible link, or warning-lamp circuit.
tags: [charging, alternator, regulator, battery, fusible, warning-lamp]
---

# Charging system

Look up the alternator connectors, warning-lamp circuit, fusible link, and alternator output spec in this app's verified data. Do not use a remembered voltage range. If the spec for the fitted alternator is not identified in the data, say `not verified in this app's data` and do not pick one of the listed ranges by guess.

## Checks

1. Measure battery voltage at rest, key off, engine off. If the data has no rest-voltage spec, report the reading and say the expected rest value is `not verified in this app's data`.
2. Check the verified fusible link or charging fuse with the battery disconnected for a resistance check, or by voltage drop with the engine running if that is the safer loaded check.
3. Look up the alternator power, field or regulator, and sense pins in the verified connector data. Check feeds with the key on and with the engine running, as the pin function requires.
4. Running voltage must be compared with the verified alternator output spec for the unit the data identifies. If the truck's alternator rating is unknown, say `not verified in this app's data`.
5. Warning-lamp circuit: follow the verified lamp path. A lamp that stays on or never lights is diagnosed from that path, not from a generic assumption.
6. A voltage-drop check on the alternator output cable and the ground path is done under charge load. Label any acceptable-drop comment as general guidance unless the verified data gives a number.

## Log the reading

Log rest voltage with key state `off`, and running voltage with key state `engine_running`. Record probe from and probe to.
