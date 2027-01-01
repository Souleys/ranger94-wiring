---
slug: eec-iv-power-and-self-test
title: EEC-IV power and self-test
when_to_use: PCM has no power, the engine control system is dead, VPWR or KAPWR is suspect, PCM grounds are suspect, or the user wants KOEO, KOER, STI, or to read trouble codes.
tags: [pcm, eec, vpwr, kapwr, power-relay, ground, koeo, koer, self-test, dtc, sti]
---

# EEC-IV power and self-test

Use the verified PCM pin table, power-relay notes, ground table, KOEO procedure, and DTC list. Do not hard-code pin numbers, colors, or code meanings. If a code or pin is not in the data, say `not verified in this app's data`.

## Power and ground

1. Look up keep-alive power, the PCM power relay, VPWR pins, and the PCM power grounds in the verified data.
2. Keep-alive should be checked with the key state the data requires. If the data does not state the expected voltage, say `expected value not verified in this app's data`.
3. VPWR is a switched feed. Use the verified note for when that circuit should have voltage. Do not assume it is hot with the key off.
4. Check PCM grounds with a voltage-drop or resistance method that matches the key and battery state. Disconnect the battery before resistance checks. If the data gives no numeric ground spec, say `expected value not verified in this app's data` and label any low-drop comment as general guidance.
5. Do not jumper across PCM circuits. Do not use a test light on PCM signal pins.

## Self-test and codes

1. Use the verified KOEO procedure text from this app, including any warm-up, key-off wait, and STI grounding instruction that the procedure actually states.
2. KOER only if the verified data describes it. If it does not, say `not verified in this app's data`.
3. Read codes from the verified DTC list. A code number that is not in the list is `not verified in this app's data`.
4. Fix hard codes before continuous-memory codes when the verified procedure says to do that.

## Log the reading

Log KAPWR, VPWR, and ground checks with the PCM pin, probes, and key state. After a self-test, the user can note the codes in the reading note.
