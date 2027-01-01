---
slug: sensor-testing
title: Sensor testing
when_to_use: Testing CKP, CMP, TPS, ECT, IAT, MAF, HO2S, or IAC, or a code or symptom that points at one of those sensors.
tags: [sensor, ckp, cmp, tps, ect, iat, maf, ho2s, o2, iac]
---

# Sensor testing

Every pin, color, and expected value must come from this app's verified connector data and spec table. If this truck's data has no CMP test, or no spec for the sensor in question, say `not verified in this app's data`. Do not borrow a spec from another engine.

## Method by sensor

1. CKP: look up the crank sensor connector and the verified AC-volt spec for cranking and for idle. Measure AC volts in the matching engine state. Do not substitute a different voltage range.
2. CMP: use only a cam sensor that the verified data actually lists. If none is listed, say `not verified in this app's data`.
3. TPS: look up the verified closed-throttle voltage and VREF. Check VREF first, then TPS signal, with the key state the data requires. Sweep the throttle only if the data describes that check.
4. ECT and IAT: the verified data may give self-test temperature conditions rather than a resistance chart. Use what the data states. If there is no resistance-versus-temperature table, say `not verified in this app's data` and do not invent one.
5. MAF: use the verified MAF connector pins and any verified signal notes. If no MAF voltage or frequency spec is listed, say `not verified in this app's data`.
6. HO2S: use the verified heater resistance and switching notes, including the temperature condition the spec states. Do not probe the signal with a test light.
7. IAC: use the verified coil resistance and any verified signal note. Resistance checks need the battery disconnected and the connector unplugged if the data's check is a component resistance check.

## Shared rules

1. Confirm sensor power, reference, and ground from the verified pin table before condemning the sensor.
2. Compare the reading only with the verified spec for the stated condition.
3. A code from the verified DTC list can point to the sensor circuit. A code that is not in the list is `not verified in this app's data`.

## Log the reading

Log the sensor reading with the connector, pin, measurement type, key or engine state, and probes. Use AC volts for CKP, DC volts for TPS and HO2S signal, and ohms for heater or IAC resistance.
