---
slug: grounds-and-voltage-drop
title: Grounds and voltage drop
when_to_use: A ground is loose, corroded, or missing, a circuit works poorly under load, or the user asks where a G-point is and how to test or clean it.
tags: [ground, voltage-drop, g101, corrosion, clean]
---

# Grounds and voltage drop

Use the verified ground table for every G-location, what it serves, and where it sits. Do not invent a ground number or location. If a ground is not in the table, say `not verified in this app's data`.

## Locate and test

1. Identify the ground from the verified table and open that item on the map.
2. Visual check: fastener tight, eyelet clean, metal bright enough to conduct. Do not claim a torque value unless the verified data states one.
3. Voltage drop: circuit under load, meter between the component ground and the battery negative post, or between the two ends of the ground path named in the data.
4. Resistance: battery disconnected, meter from the ground eyelet to battery negative. A continuity beep alone does not prove the ground can carry load.
5. If the verified data gives no numeric ground spec, say `expected value not verified in this app's data`. General guidance, labeled as general: a good ground shows a very low voltage drop under load. Do not invent a millivolt limit.

## Clean and repair

1. Disconnect the battery negative before removing a ground fastener.
2. Clean the eyelet and the mounting surface, refit the fastener, and protect the joint from corrosion.
3. Do not move a ground to a new location that the verified data does not list.
4. Re-test under load after the repair.

## Log the reading

Log the ground check as `voltage_drop` or `ohms`, with key state matching the test, probe from the ground point, and probe to battery negative or the named return.
