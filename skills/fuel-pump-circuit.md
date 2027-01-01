---
slug: fuel-pump-circuit
title: Fuel pump circuit
when_to_use: No fuel pressure, pump does not run, pump runs and dies, or a check of the fuel pump relay, inertia switch, pump power, pump ground, or fuel pressure.
tags: [fuel, pump, relay, inertia, pressure, no-start]
---

# Fuel pump circuit

Fuel can spray and ignite. Relieve pressure only by the method the verified data or a cited service procedure states. If that method is not in this app's data, say `not verified in this app's data` and warn the user to treat the rail as pressurized, wear eye protection, and keep sparks away.

Look up the relay, inertia switch, pump connector, circuit numbers, colors, fuse, and ground in the verified data. Do not supply them from memory.

## Circuit order

1. Confirm the pump command path from the verified data: PCM control of the relay, relay output, inertia switch, pump, and pump ground.
2. Check the verified pump fuse with the battery state the check requires.
3. With the key in the state the data requires, check for voltage at the relay output, then at the inertia switch, then at the pump. Stop at the first point where the verified feed is missing.
4. Check the inertia switch only as the verified notes describe it, including any reset instruction that is actually in the data. If reset is not described, say `not verified in this app's data`.
5. Check pump ground at the verified ground point. If no numeric ground spec is listed, say `expected value not verified in this app's data`.
6. The PCM pump monitor, if listed, is a signal circuit. Use a DMM, not a test light.
7. Pressure: use the verified fuel-rail pressure spec if one is listed, including the key or vacuum condition the spec states. If no spec is listed, say `not verified in this app's data`.

## Log the reading

Log pump voltage with key state `run` or the state used, probes at the verified connector and pin, and log pressure only as a note if the reading form has no pressure measurement. Use measurement `other` and put PSI in the note when pressure was measured.
