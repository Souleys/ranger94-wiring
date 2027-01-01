---
slug: automotive-wiring
title: Automotive wiring
when_to_use: Reading a Ford diagram, circuit number, wire color abbreviation, connector, pin, splice, or ground, or tracing a circuit from source to load to ground.
tags: [wiring, diagram, circuit, color, connector, pin, splice, ground, back-probe, repair]
---

# Automotive wiring

Use this procedure to read the truck. Do not supply a pin, color, circuit, location, or connector from memory.

## Read the diagram

1. Find the circuit number and the wire color in this app's verified data. A Ford color is written base first, then a stripe: `LT GRN/ORG` means a light-green wire with an orange stripe. A single abbreviation is a solid color.
2. Color abbreviations used when reading a verified color string: BLK black, BRN brown, TAN tan, RED red, PNK pink, ORG orange, YEL yellow, GRN green, LT GRN light green, DK GRN dark green, BLU blue, LT BLU light blue, DK BLU dark blue, PPL purple, GRY gray, WHT white. If a color string is not in the verified data, say `not verified in this app's data`.
3. Connector IDs in Ford diagrams start with C. Splices start with S. Grounds start with G. Look up the ID in the verified connector, splice, or ground tables. Do not invent a location for an ID that is missing.
4. Pin numbers come from the verified pin table for that connector. State which side you are viewing only when the verified data says so. If the viewing side is not in the data, say `not verified in this app's data` and tell the user to confirm the pin number on the connector before probing.

## Trace the circuit

1. Start at the verified source: battery, fuse, relay, or switch named in the data.
2. Follow the verified circuit number and color through each named connector, splice, and load.
3. End at the verified ground or return path.
4. If any hop is missing from the data, stop and say `not verified in this app's data`. Do not fill the gap.

## Probe and repair

1. Prefer back-probing a connected connector so the circuit stays loaded. Use pin drag only when the verified test needs the connector unplugged, and say why.
2. Do not pierce insulation. A pierced wire lets in water and corrosion.
3. Resistance and continuity checks need the circuit de-energized. Disconnect the battery negative before unplugging the PCM.
4. Repair with solder and heat-shrink, matching the wire gauge already on the truck. Do not recommend a gauge that the verified data does not state; say `not verified in this app's data` and match the existing wire.
5. After a repair, log the reading from the item panel or from a test-step card. Record the connector, pin, probes, key state, and meter setting.
