import { CONNECTORS, MAP_NODES, PCM_PINS } from "../data/wiring";
import { DTC_ROWS } from "../data/reference";
import { C105_PINS, CAB_PINOUTS } from "../data/overnight";

export type SearchHit = {
  kind: "node" | "dtc" | "pin";
  id: string;
  label: string;
  detail: string;
};

function hay(parts: Array<string | null | undefined>): string {
  return parts.filter(Boolean).join(" ").toLowerCase();
}

function matches(text: string, query: string): boolean {
  const tokens = query.split(/[^a-z0-9]+/).filter(Boolean);
  if (tokens.length === 0) return text.includes(query);
  return tokens.every((token) => text.includes(token));
}

export function searchApp(query: string): SearchHit[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  const hits: SearchHit[] = [];

  for (const node of MAP_NODES) {
    const connector = CONNECTORS.find((item) => item.id === node.connectorId);
    const pinText = connector?.pins.map((pin) => `${pin.pin} ${pin.color} ${pin.function} ${pin.route}`).join(" ") ?? "";
    const circuitText = node.circuits?.map((row) => row.join(" ")).join(" ") ?? "";
    const text = hay([node.name, node.short, node.location, node.does, pinText, circuitText, node.specs]);
    if (matches(text, q)) {
      hits.push({ kind: "node", id: node.id, label: `${node.short} · ${node.name}`, detail: node.location });
    }
  }

  for (const pin of PCM_PINS) {
    const text = hay([String(pin.pin), pin.color, pin.function, pin.route, pin.controls, "pcm", "c279"]);
    if (matches(text, q)) {
      hits.push({ kind: "pin", id: "pcm", label: `PCM pin ${pin.pin}`, detail: `${pin.color} · ${pin.function}` });
    }
  }

  for (const [pin, circuit] of C105_PINS) {
    if (matches(hay([pin, circuit, "c105", "bulkhead"]), q)) {
      hits.push({ kind: "pin", id: "c105", label: `C105 pin ${pin}`, detail: circuit });
    }
  }

  for (const table of CAB_PINOUTS) {
    for (const row of table.rows) {
      if (matches(hay([...row, table.title]), q)) {
        hits.push({ kind: "pin", id: table.id, label: table.title, detail: row.join(" · ") });
      }
    }
  }

  for (const [code, meaning] of DTC_ROWS) {
    if (matches(hay([code, meaning, "dtc"]), q)) {
      hits.push({ kind: "dtc", id: code, label: `DTC ${code}`, detail: meaning });
    }
  }

  return hits.slice(0, 12);
}
