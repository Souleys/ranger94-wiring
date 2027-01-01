---
slug: electrical-diagnostics
title: Electrical diagnostics
when_to_use: Using a meter for voltage, resistance, continuity, voltage drop, opens, shorts, parasitic draw, fuses, relays, diodes, or choosing a test light versus a DMM.
tags: [dmm, meter, voltage, resistance, continuity, voltage-drop, parasitic, fuse, relay, diode, test-light, wiggle]
---

# Electrical diagnostics

Meter method only. Any expected voltage, resistance, or pin must be looked up in this app's verified data. If it is not there, say `not verified in this app's data`.

## DMM basics

1. Voltage: meter in DC or AC volts as the circuit requires, black lead on a known good ground, red lead on the point under test. The circuit stays powered for a voltage check.
2. Resistance: only on a de-energized circuit. Disconnect the battery negative first. An energized resistance reading is not valid.
3. Continuity: same rule as resistance. A beep means a low-resistance path, not that the circuit can carry load.
4. Compare the reading with the verified spec for that item. If no verified spec exists, say `expected value not verified in this app's data` and give only general guidance, labeled as general guidance.

## Voltage drop

1. Voltage drop is measured with the circuit under load, meter across the two ends of the path being checked, not from the point to ground.
2. Check the power side and the ground side separately.
3. General guidance, not a verified truck spec: a healthy power or ground path usually shows only a small drop under load, and a larger drop points to unwanted resistance. Do not state a numeric pass limit unless the verified data gives one. If it does not, say `expected value not verified in this app's data`.

## Opens, shorts, and high resistance

1. An open shows missing voltage downstream, or no continuity on a de-energized path.
2. A short to ground can blow a fuse or pull a feed down. A short to power puts voltage where the verified data says there should be none.
3. High resistance can still pass a continuity beep and fail under load. Confirm with a loaded voltage-drop check.
4. A wiggle test moves the harness, connector, or ground while watching the meter. A jump in the reading points to an intermittent connection.

## Parasitic draw

1. This is a general procedure. Key off, doors and lamps in the state the test needs, meter in series with the battery negative cable or across a removed fuse only if that method is appropriate.
2. Wait for modules to sleep before judging the draw. The sleep time and acceptable draw for this truck are not assumed. If they are not in the verified data, say `not verified in this app's data`.
3. Pull fuses one at a time, using the verified fuse table, and watch for the draw to drop. Do not invent a fuse assignment.

## Test light, fuses, relays, diodes

1. A DMM is the default. Do not use a test light on PCM or EDIS signal circuits.
2. A fuse or relay check uses the verified fuse and relay table. If the table conflicts or omits a rating, say `not verified in this app's data`.
3. A diode check is a meter function for a component the verified data identifies as a diode. Do not assume a diode is present.

## Log the reading

Log each measurement from the item panel or a test-step card: measurement type, value, key state, probe from, and probe to.
