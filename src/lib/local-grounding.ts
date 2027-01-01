import {
  CA_PCM_DIFF,
  CONNECTORS,
  HARNESS_RUNS,
  MAP_NODES,
  NODE_LINKS,
  PCM_PINS,
  VACUUM_NOTES,
} from "../data/wiring";
import {
  CODE_CLEARING,
  DTC_LOOKUP_NOTES,
  DTC_ROWS,
  FUSE_CONFLICT_NOTE,
  FUSE_ROWS,
  GROUND_ROWS,
  HEADLAMP_SOLID_RED_NOTE,
  KNOWN_GAPS,
  KOEO_PROCEDURE,
  KOER_PROCEDURE,
  RABS_PROCEDURE,
  SOLID_RED_ROWS,
  SPEC_ROWS,
  SPLICE_ROWS,
  TSB_ROWS,
  WIGGLE_AND_OUTPUT,
} from "../data/reference";
import {
  BODY_PINOUTS,
  BULB_ROWS,
  C105_PINS,
  CAB_PINOUTS,
  CHARGING_ROWS,
  CONFLICT_ROWS,
  DRIVELINE_ROWS,
  GAP_ROWS,
  RELAY_ROWS,
  TORQUE_ROWS,
} from "../data/overnight";

export const LOCAL_INPUT_TOKEN_BUDGET = 6000;

type Row = { text: string; score: number };

export type LocalSelection = {
  nodeId?: string | null;
  connectorId?: string | null;
  harnessId?: string | null;
  pin?: string | null;
};

/** Conservative Qwen-style estimate. The measured prompt runs a bit under this. */
export function estimateTokens(text: string): number {
  return Math.ceil(text.length / 2.6);
}

function words(text: string): string[] {
  return text
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((part) => part.length >= 2 && !STOP.has(part));
}

const STOP = new Set([
  "the",
  "and",
  "for",
  "what",
  "where",
  "which",
  "with",
  "from",
  "that",
  "this",
  "wire",
  "color",
  "does",
  "how",
  "is",
  "on",
  "to",
  "of",
  "a",
  "an",
]);

function scoreText(text: string, queryWords: Set<string>, query: string): number {
  const hay = text.toLowerCase();
  let score = 0;
  for (const word of queryWords) {
    if (hay.includes(word)) score += word.length >= 4 ? 3 : 1;
  }
  const circuits = query.match(/\b\d{2,4}\b/g) ?? [];
  for (const circuit of circuits) {
    if (hay.includes(circuit)) score += 8;
  }
  return score;
}

function catalog(): string[] {
  const rows: string[] = [];
  for (const pin of PCM_PINS) {
    rows.push(`PCM C279 pin ${pin.pin} | ${pin.color} | ${pin.function} | ${pin.route} | ${pin.controls}`);
  }
  for (const diff of CA_PCM_DIFF) {
    rows.push(`California PCM difference | ${diff.join(" | ")}`);
  }
  for (const connector of CONNECTORS) {
    rows.push(
      `Connector ${connector.id} | ${connector.name} | ${connector.short} | ${connector.location} | ${connector.summary} | ${connector.controls} | ${connector.verified} | gaps: ${connector.gaps.join("; ") || "none listed"}`,
    );
    for (const route of connector.routes) rows.push(`Connector ${connector.id} route | ${route}`);
    for (const pin of connector.pins) {
      rows.push(
        `Connector ${connector.id} pin ${pin.pin} | ${pin.color} | ${pin.function} | ${pin.route} | ${pin.controls}`,
      );
    }
  }
  for (const node of MAP_NODES) {
    rows.push(
      `Node ${node.id} | ${node.short} | ${node.name} | ${node.location} | ${node.does} | fuse: ${node.fuse ?? "not listed"} | ground: ${node.ground ?? "not listed"} | specs: ${node.specs ?? "not listed"} | dtcs: ${node.dtcs ?? "not listed"} | failures: ${node.failures ?? "not listed"}`,
    );
    for (const circuit of node.circuits ?? []) rows.push(`Node ${node.id} circuit | ${circuit.join(" | ")}`);
  }
  for (const harness of HARNESS_RUNS) {
    rows.push(`Harness ${harness.id} | ${harness.name} | ${harness.code} | ${harness.feeds} | ${harness.approxNote}`);
  }
  for (const link of NODE_LINKS) {
    rows.push(`Circuit link ${link.from} to ${link.to} | ${link.wire} | ${link.purpose} | ${link.source}`);
  }
  for (const row of FUSE_ROWS) rows.push(`Fuse | ${row.join(" | ")}`);
  rows.push(`Fuse conflict note | ${FUSE_CONFLICT_NOTE}`);
  rows.push(`Headlamp solid red note | ${HEADLAMP_SOLID_RED_NOTE}`);
  for (const row of SOLID_RED_ROWS) rows.push(`Solid red audit | ${row.join(" | ")}`);
  for (const row of GROUND_ROWS) rows.push(`Ground | ${row.join(" | ")}`);
  for (const row of SPLICE_ROWS) rows.push(`Splice | ${row.join(" | ")}`);
  for (const row of SPEC_ROWS) rows.push(`Spec | ${row.join(" | ")}`);
  for (const row of DTC_ROWS) rows.push(`DTC | ${row.join(" | ")}`);
  rows.push(`DTC lookup notes | ${DTC_LOOKUP_NOTES}`);
  rows.push(`KOEO | ${KOEO_PROCEDURE}`);
  rows.push(`KOER | ${KOER_PROCEDURE}`);
  rows.push(`Code clearing | ${CODE_CLEARING}`);
  rows.push(`RABS | ${RABS_PROCEDURE}`);
  rows.push(`Wiggle and output | ${WIGGLE_AND_OUTPUT}`);
  for (const row of TSB_ROWS) rows.push(`Recall or TSB | ${row.join(" | ")}`);
  for (const note of VACUUM_NOTES) rows.push(`Vacuum ${note.id} | ${note.name} | ${note.text}`);
  for (const pin of C105_PINS) rows.push(`C105 | ${pin.join(" | ")}`);
  for (const block of CAB_PINOUTS) {
    rows.push(`Cab pinout ${block.id} | ${block.title} | ${block.source} | ${block.kind}`);
    for (const row of block.rows) rows.push(`Cab pinout ${block.id} | ${row.join(" | ")}`);
  }
  for (const row of BODY_PINOUTS) rows.push(`Body pinout | ${row.title} | ${row.detail} | ${row.source} | ${row.kind}`);
  for (const row of DRIVELINE_ROWS) rows.push(`Driveline | ${row.title} | ${row.detail} | ${row.source} | ${row.kind}`);
  for (const row of TORQUE_ROWS) rows.push(`Torque | ${row.join(" | ")}`);
  for (const row of CHARGING_ROWS) rows.push(`Charging | ${row.join(" | ")}`);
  for (const row of BULB_ROWS) rows.push(`Bulb | ${row.join(" | ")}`);
  for (const row of RELAY_ROWS) rows.push(`Relay | ${row.join(" | ")}`);
  for (const row of CONFLICT_ROWS) rows.push(`Conflict | ${row.title} | ${row.detail} | ${row.status}`);
  for (const row of GAP_ROWS) rows.push(`Gap | ${row}`);
  for (const row of KNOWN_GAPS) rows.push(`Known gap | ${row.title} | ${row.detail} | ${row.status}`);
  return rows;
}

const ROWS = catalog();

function selectionBoost(text: string, selected: LocalSelection | undefined, query: string): number {
  if (!selected) return 0;
  const hay = text.toLowerCase();
  let score = 0;
  if (selected.nodeId && hay.includes(selected.nodeId.toLowerCase())) score += 12;
  if (selected.connectorId && hay.includes(selected.connectorId.toLowerCase())) score += 12;
  if (selected.harnessId && hay.includes(selected.harnessId.toLowerCase())) score += 10;
  if (selected.pin && new RegExp(`\\bpin ${selected.pin}\\b`, "i").test(text)) score += 10;
  if (selected.connectorId === "pcm" || selected.nodeId === "pcm") {
    if (hay.startsWith("pcm c279")) score += 4;
  }
  const pinMatch = query.match(/\bpin\s*(\d+)\b/i);
  if (pinMatch && new RegExp(`\\bpin ${pinMatch[1]}\\b`, "i").test(text)) score += 6;
  return score;
}

export function retrieveLocalRows(query: string, selected?: LocalSelection, budgetTokens = 4200): string[] {
  const queryWords = new Set(words(`${query} ${selected?.nodeId ?? ""} ${selected?.connectorId ?? ""} ${selected?.harnessId ?? ""} ${selected?.pin ?? ""}`));
  const ranked: Row[] = ROWS.map((text) => ({
    text,
    score: scoreText(text, queryWords, query) + selectionBoost(text, selected, query),
  }))
    .filter((row) => row.score >= 4)
    .sort((a, b) => b.score - a.score || a.text.length - b.text.length);

  const picked: string[] = [];
  let used = 0;
  for (const row of ranked) {
    const cost = estimateTokens(row.text) + 1;
    if (used + cost > budgetTokens) continue;
    picked.push(row.text);
    used += cost;
    if (picked.length >= 80) break;
  }
  return picked;
}

export function buildLocalSystemPrompt(options: {
  query: string;
  selected?: LocalSelection;
  extraContext: string;
  reservedTokens?: number;
}): { prompt: string; estimatedTokens: number; rowCount: number } {
  const reserved = options.reservedTokens ?? 0;
  const header = `You are the service assistant for a US 1994 Ford Ranger 4.0L (EEC-IV).

Answer ONLY from the retrieved verified rows below. Those rows are the only truck data you may use.
If a fact is not in those rows, say exactly: not verified in this app's data
Do not guess, infer, or fill gaps from general automotive knowledge.
If a row is marked conflict or gap, say so.
Cite the connector, pin, circuit, or table named in the row.
When a retrieved row names a node or harness id, you may add a map token on its own line:
[[node:NODE_ID]]
[[harness:HARNESS_ID]]
Use only ids that appear in the retrieved rows.

If the user attached a photo, describe only what is visible. Do not invent a wire color, pin, circuit, location, or spec from the photo.

For any electrical test, add a short safety note: disconnect the battery negative before unplugging the PCM, and do not probe a circuit in a way the rows do not support.
When the user asks how to test an item, describes a symptom, or the message starts with "How to test", call the present_test_steps tool if you can. If the tool call fails, answer in plain text and keep these accuracy rules. If a save or log request does not produce a propose_reading card, say the reading was not saved and ask the user to confirm the value and point.
Expected values must come only from the retrieved rows. If no verified value is in those rows, say exactly "expected value not verified in this app's data".
Do not invent meter readings.
When the user asks to save or log a reading, call propose_reading only if the value and test point are both clear. A request such as "save 12.4 volts at EDIS pin 8" is clear: call the tool. Map the point to a node, connector pin, or circuit from the retrieved rows. Use null for a probe point or key state the user did not state. Do not ask about probe placement before proposing the card. If the value or point is unclear, ask one short question and do not call the tool. Do not invent a value, point, or spec. Nothing is saved until the user taps Save.

Skills are procedure only. They never override the retrieved rows.

${options.extraContext}
`;

  const budget = Math.max(800, LOCAL_INPUT_TOKEN_BUDGET - reserved - estimateTokens(header) - estimateTokens(options.query));
  const rows = retrieveLocalRows(options.query, options.selected, budget);
  const body =
    rows.length === 0
      ? "RETRIEVED VERIFIED ROWS: none matched this question. Say not verified in this app's data for any truck-specific fact."
      : `RETRIEVED VERIFIED ROWS (${rows.length}):\n${rows.join("\n")}`;
  const prompt = `${header}\n${body}\n`;
  return { prompt, estimatedTokens: estimateTokens(prompt), rowCount: rows.length };
}
