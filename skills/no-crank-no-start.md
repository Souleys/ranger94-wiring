---
slug: no-crank-no-start
title: No-crank and no-start
when_to_use: The engine does not crank, cranks but does not start, or the user asks about the starter, clutch switch, neutral safety, spark, fuel, or EEC power during a no-start.
tags: [no-crank, no-start, starter, crank, clutch, neutral, spark, fuel, eec]
---

# No-crank and no-start

Separate no-crank from crank-but-no-start. Look up every connector, pin, color, fuse, and ground in this app's verified data. If a step's value is missing, say `not verified in this app's data`.

## No-crank

1. Confirm battery voltage at rest from the verified charging or battery notes if present. If no rest voltage is listed, say `not verified in this app's data` and use only general guidance that a weak battery can prevent cranking.
2. Follow the verified starting path: battery, starter relay, starter solenoid, and the clutch or neutral-safety input named in the data.
3. Check for voltage at each verified point while cranking is requested. A missing voltage stops the path at that point. A present voltage moves the check downstream.
4. Check the verified starter ground path. Do not invent a ground ID.
5. If the starter motor draw spec is in the verified data, use that spec. Otherwise say `not verified in this app's data`.

## Crank, no-start

1. After cranking is confirmed, triage spark, fuel, and EEC power, in that order unless a verified code or symptom points elsewhere.
2. Spark: use the EDIS ignition skill and the verified ignition connectors.
3. Fuel: use the fuel-pump skill and the verified pump, relay, and inertia-switch data. Observe fuel-pressure safety.
4. EEC power: use the EEC-IV power skill and the verified PCM power, keep-alive, and ground data.
5. Read codes only with the verified self-test procedure.

## Log the reading

For each check, log the reading with the connector or component, key state (`crank`, `run`, or `off`), probes, and meter setting.
