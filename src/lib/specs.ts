import { MAP_NODES } from "../data/wiring";
import { SOLID_RED_ROWS, SPEC_ROWS } from "../data/reference";
import type { MeterReading } from "./readings";

const SPEC_HINTS: { match: RegExp; row: string }[] = [
  { match: /ckp|crankshaft/i, row: "CKP sensor (VRS) output" },
  { match: /iac/i, row: "IAC solenoid" },
  { match: /o2|ho2s|oxygen/i, row: "HO2S (O2 sensor)" },
  { match: /inject/i, row: "Fuel injectors (4.0L)" },
  { match: /tps|vref/i, row: "TPS / VREF voltage" },
  { match: /alternator|\balt\b/i, row: "Alternator output" },
  { match: /starter/i, row: "Starter motor draw" },
];

function nodeForReading(reading: MeterReading) {
  const direct = MAP_NODES.find((node) => node.id === reading.target_id);
  if (direct) return direct;
  const connectorId = reading.target_id.split(":")[0];
  return MAP_NODES.find((node) => node.connectorId === connectorId || node.id === connectorId) ?? null;
}

export function verifiedSpecFor(reading: MeterReading): string | null {
  const parts: string[] = [];
  const node = nodeForReading(reading);
  if (node?.specs) parts.push(node.specs);

  const haystack = [reading.target_id, reading.pin, reading.circuit, reading.probe_from, reading.probe_to, node?.name, node?.short]
    .filter(Boolean)
    .join(" ");

  for (const hint of SPEC_HINTS) {
    if (!hint.match.test(haystack)) continue;
    const row = SPEC_ROWS.find((item) => item[0] === hint.row);
    if (row) parts.push(`${row[0]}: ${row[1]} (${row[2]})`);
  }

  if (/\b361\b|vpwr/i.test(haystack)) {
    const row = SOLID_RED_ROWS.find((item) => item[0].startsWith("Circuit 361"));
    if (row) parts.push(`${row[0]}: ${row[2]}`);
  }

  const unique = [...new Set(parts)];
  return unique.length > 0 ? unique.join(" · ") : null;
}
