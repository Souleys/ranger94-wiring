---
slug: edis-ignition-no-spark
title: EDIS ignition and no-spark
when_to_use: No spark, weak spark, stalling tied to ignition, or a test of EDIS, CKP, PIP, SPOUT, IDM, the coil pack, or the crank sensor.
tags: [edis, spark, ignition, ckp, pip, spout, idm, coil, crank]
---

# EDIS ignition and no-spark

Use the verified EDIS, CKP, coil, and PCM pin data. Do not recall pin numbers, colors, or CKP voltages from memory. If a needed pin or spec is absent, say `not verified in this app's data`.

## Test order

1. Confirm the complaint: no spark at the plugs, or spark present and the miss is elsewhere.
2. Look up the crank sensor connector and its verified AC output spec. Measure with the meter on AC volts, engine state as the spec requires (cranking or idle). The expected value must be the verified spec, copied exactly.
3. Look up the EDIS connector pins for the crank signal, PIP, SPOUT, IDM, coil drive, power, and ground. Use only pins that the verified table lists.
4. Check EDIS power and ground with the key state the verified data requires. Power and ground faults come before condemning the module.
5. Check PIP and IDM only as the verified pin functions describe them. Do not probe PCM or EDIS signal pins with a test light. Use a DMM.
6. Check coil primary and secondary only with methods the verified data supports. If a coil resistance or output spec is not in the data, say `not verified in this app's data`.
7. SPOUT: follow the verified SPOUT notes, including any shorting-bar instruction that the data actually states. If the data does not say to open or close SPOUT for a given test, say `not verified in this app's data`.

## What the result means

- A crank signal outside the verified spec points at the sensor, its wiring, or its ground, using the verified colors and pins.
- A good crank signal with missing PIP or coil drive moves the fault toward EDIS power, ground, or the module, after those supplies are proven.
- A good coil command with no spark moves the check to the coil, plugs, and wires, without inventing a resistance spec.

## Log the reading

Log CKP AC volts with key state `crank` or `engine_running` to match the spec, and log EDIS power, ground, PIP, and IDM checks with the pin and probes filled in.
