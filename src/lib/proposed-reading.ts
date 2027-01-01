import { CONNECTORS, MAP_NODES } from "../data/wiring";
import { KEY_STATES, MEASUREMENTS, TARGET_TYPES, type KeyState, type Measurement, type TargetType } from "./reading-types";
import { z } from "zod";

export const proposedReadingSchema = z.object({
  point: z.string(),
  target_type: z.enum(TARGET_TYPES),
  target_id: z.string(),
  pin: z.string().nullable(),
  circuit: z.string().nullable(),
  measurement: z.enum(MEASUREMENTS),
  value: z.number().nullable(),
  unit: z.string().nullable(),
  key_state: z.enum(KEY_STATES),
  probe_from: z.string().nullable(),
  probe_to: z.string().nullable(),
  note: z.string().nullable(),
});

export type ProposedReading = z.infer<typeof proposedReadingSchema>;

export type ResolvedReading =
  | { ok: true; reading: ProposedReading; label: string }
  | { ok: false; question: string };

function connectorByName(text: string) {
  const hay = text.toLowerCase();
  return CONNECTORS.find((connector) => {
    const names = [connector.id, connector.short, connector.name].map((item) => item.toLowerCase());
    return names.some((name) => name.length >= 3 && hay.includes(name));
  });
}

function nodeByName(text: string) {
  const hay = text.toLowerCase();
  return MAP_NODES.find((node) => {
    const names = [node.id, node.short, node.name].map((item) => item.toLowerCase());
    return names.some((name) => hay.includes(name));
  });
}

function pinFromText(text: string): string | null {
  const match = text.match(/\bpin\s*([0-9]+)\b/i);
  return match?.[1] ?? null;
}

function circuitFromPin(connectorId: string, pin: string): string | null {
  const connector = CONNECTORS.find((item) => item.id === connectorId);
  const row = connector?.pins.find((item) => String(item.pin) === pin);
  const match = row?.function.match(/\bckt\s*([0-9]+)\b/i) ?? row?.function.match(/\bcircuit\s*([0-9]+)\b/i);
  return match?.[1] ?? null;
}

export function resolveReadingTarget(input: {
  point?: string | null;
  target_id?: string | null;
  pin?: string | null;
  circuit?: string | null;
}): { target_type: TargetType; target_id: string; pin: string | null; circuit: string | null; label: string } | { question: string } {
  const point = `${input.point ?? ""} ${input.target_id ?? ""} ${input.pin ? `pin ${input.pin}` : ""}`.trim();
  const pin = input.pin?.trim() || pinFromText(point);
  const rawId = input.target_id?.trim() ?? "";
  const idPin = rawId.match(/^([a-z0-9-]+):([0-9]+)$/i);

  const connector =
    CONNECTORS.find((item) => item.id === rawId || item.id === idPin?.[1]) ??
    (point ? connectorByName(point) : undefined);
  const node =
    MAP_NODES.find((item) => item.id === rawId || item.id === rawId.toLowerCase()) ??
    (point ? nodeByName(point) : undefined);

  const connectorId = connector?.id ?? node?.connectorId ?? null;
  const pinNumber = pin ?? idPin?.[2] ?? null;

  if (connectorId && pinNumber) {
    const owner = CONNECTORS.find((item) => item.id === connectorId);
    const pinRow = owner?.pins.find((item) => String(item.pin) === pinNumber);
    if (!owner || !pinRow) {
      return { question: `Pin ${pinNumber} is not in the verified data for that connector. Which connector and pin is this reading from?` };
    }
    return {
      target_type: "pin",
      target_id: `${owner.id}:${pinNumber}`,
      pin: pinNumber,
      circuit: input.circuit?.trim() || circuitFromPin(owner.id, pinNumber),
      label: `${owner.short} pin ${pinNumber}`,
    };
  }

  if (node) {
    return {
      target_type: node.kind === "ground" ? "ground" : "component",
      target_id: node.id,
      pin: null,
      circuit: input.circuit?.trim() || null,
      label: node.short,
    };
  }

  if (connector) {
    return {
      target_type: "connector",
      target_id: connector.id,
      pin: null,
      circuit: input.circuit?.trim() || null,
      label: connector.short,
    };
  }

  if (input.circuit?.trim()) {
    return {
      target_type: "circuit",
      target_id: input.circuit.trim(),
      pin: null,
      circuit: input.circuit.trim(),
      label: `Circuit ${input.circuit.trim()}`,
    };
  }

  return { question: "Which connector and pin, ground, or circuit is this reading from?" };
}

export function normalizeProposal(input: ProposedReading): ResolvedReading {
  if (input.measurement !== "continuity" && (input.value === null || Number.isNaN(input.value))) {
    return { ok: false, question: "What meter value should be saved?" };
  }
  const resolved = resolveReadingTarget(input);
  if ("question" in resolved) return { ok: false, question: resolved.question };
  return {
    ok: true,
    label: resolved.label,
    reading: {
      ...input,
      target_type: resolved.target_type,
      target_id: resolved.target_id,
      pin: resolved.pin,
      circuit: resolved.circuit,
    },
  };
}

export function measurementFromUnit(unit: string): Measurement {
  const text = unit.toLowerCase();
  if (/voltage drop|drop/.test(text)) return "voltage_drop";
  if (/ohm|ω/.test(text)) return "ohms";
  if (/amp/.test(text)) return "amps";
  if (/ac|vac/.test(text)) return "ac_volts";
  if (/volt|\bv\b/.test(text)) return "dc_volts";
  return "other";
}

export function parseReadingUtterance(text: string): ResolvedReading | null {
  if (!/\b(save|log)\b/i.test(text)) return null;
  const match = text.match(/\b(?:save|log)\b\s+(-?\d+(?:\.\d+)?)\s*([a-zA-ZΩ]+(?:\s+[a-zA-Z]+)?)?\s*(?:at|on|for|from)?\s*(.*)$/i);
  if (!match) return { ok: false, question: "What value and test point should be saved?" };
  const value = Number(match[1]);
  const unitText = match[2] ?? "";
  const point = (match[3] ?? "").trim();
  if (!point) return { ok: false, question: "Which connector and pin, ground, or circuit is this reading from?" };
  const measurement = measurementFromUnit(unitText || "volts");
  const key_state: KeyState = /\bengine running\b/i.test(text)
    ? "engine_running"
    : /\bcrank/i.test(text)
      ? "crank"
      : /\bkey on|run\b/i.test(text)
        ? "run"
        : /\bkey off\b/i.test(text)
          ? "off"
          : "unknown";
  return normalizeProposal({
    point,
    target_type: "other",
    target_id: point,
    pin: pinFromText(point),
    circuit: null,
    measurement: MEASUREMENTS.includes(measurement) ? measurement : "other",
    value,
    unit: unitText || null,
    key_state: KEY_STATES.includes(key_state) ? key_state : "unknown",
    probe_from: point,
    probe_to: null,
    note: null,
  });
}
