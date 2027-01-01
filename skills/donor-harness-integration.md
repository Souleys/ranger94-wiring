---
slug: donor-harness-integration
title: Donor harness integration
when_to_use: Unknown wires from a donor or swapped harness, especially unidentified solid-red wires, need to be identified, labeled, or capped.
tags: [donor, solid-red, unknown-wire, continuity, cap, label, radiator]
---

# Donor harness integration

Never guess a wire's identity. A color match is not an identification. Use the verified solid-red audit and the verified connector, fuse, and ground tables. If the audit does not identify the wire, say `not verified in this app's data`.

The user's known case is unidentified solid-red wires behind the radiator. Start from the verified solid-red audit for that case. Do not add candidate circuits that the audit does not list.

## Identify

1. Battery disconnected before any resistance or continuity check.
2. Meter on ohms or continuity. Probe the unknown wire and one known point named in the verified audit, such as a listed connector pin or PCM pin.
3. A near-zero ohm reading supports that the unknown wire is continuous with that known point. An open reading rules that candidate out.
4. Repeat for each candidate the verified audit lists. Do not stop at the first color resemblance.
5. If continuity does not match any verified candidate, the wire stays unidentified. Say `not verified in this app's data`.
6. With the battery reconnected, a voltage check can support the identification only under the key state the verified audit states. Do not treat voltage alone as proof of identity.

## Label and cap

1. Label a wire only after the continuity check matches a verified point. Write the verified circuit number, color, and the point it matched.
2. An unused circuit stays disconnected. Cap and insulate each unused wire individually, as the verified audit says when no continuity is found.
3. Do not splice an unidentified donor wire into a headlamp or other circuit. The verified headlamp note says those feeds are not plain solid red; confirm the headlamp colors in the verified data before saying more.
4. Do not power an unknown wire to "see what happens."

## Log the reading

Log each continuity check as `ohms` or `continuity`, key state `battery_disconnected`, probe from the unknown wire, and probe to the verified known point. Put the candidate name in the note.
