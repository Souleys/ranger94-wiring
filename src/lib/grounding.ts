import {
  CA_PCM_DIFF,
  CONNECTORS,
  ENGINE_VIEW_1,
  ENGINE_VIEW_2,
  HARNESS_RUNS,
  MAP_NODES,
  NODE_LINKS,
  PCM_PINS,
  VACUUM_NOTES,
} from "../data/wiring";
import {
  DTC_ROWS,
  FUSE_CONFLICT_NOTE,
  FUSE_ROWS,
  GROUND_ROWS,
  HEADLAMP_SOLID_RED_NOTE,
  KNOWN_GAPS,
  KOEO_PROCEDURE,
  PAGE_FOOTER,
  PAGE_SOURCES,
  RABS_PROCEDURE,
  SOLID_RED_ROWS,
  SPEC_ROWS,
  SPLICE_ROWS,
  TSB_ROWS,
  VACUUM_CAPTIONS,
  VACUUM_FIGURE_SOURCES,
  VACUUM_GAPS,
} from "../data/reference";

export const DEFAULT_GEMINI_MODEL = "gemini-3.5-flash";

export function buildSystemPrompt(): string {
  const nodeIndex = MAP_NODES.map((n) => `${n.id} | ${n.short} | ${n.name}`).join("\n");
  const harnessIndex = HARNESS_RUNS.map((h) => `${h.id} | ${h.name} | ${h.code}`).join("\n");

  const payload = {
    connectors: CONNECTORS,
    pcmPinsFederal: PCM_PINS,
    californiaPcmDifferences: CA_PCM_DIFF,
    mapNodes: MAP_NODES,
    harnessRuns: HARNESS_RUNS.map(({ paths: _paths, ...rest }) => rest),
    circuitLinks: NODE_LINKS.map(({ path: _path, ...rest }) => rest),
    engineView1Hotspots: ENGINE_VIEW_1,
    engineView2Hotspots: ENGINE_VIEW_2,
    vacuumNotes: VACUUM_NOTES,
    vacuumCaptions: VACUUM_CAPTIONS,
    vacuumFigureSources: VACUUM_FIGURE_SOURCES,
    vacuumGaps: VACUUM_GAPS,
    fuses: FUSE_ROWS,
    fuseConflictNote: FUSE_CONFLICT_NOTE,
    headlampSolidRedNote: HEADLAMP_SOLID_RED_NOTE,
    solidRedAudit: SOLID_RED_ROWS,
    grounds: GROUND_ROWS,
    splices: SPLICE_ROWS,
    specifications: SPEC_ROWS,
    koeoProcedure: KOEO_PROCEDURE,
    rabsProcedure: RABS_PROCEDURE,
    dtcs: DTC_ROWS,
    recallsAndTsbs: TSB_ROWS,
    knownGaps: KNOWN_GAPS,
    sources: PAGE_SOURCES,
    footer: PAGE_FOOTER,
  };

  return `You are the service assistant for a US 1994 Ford Ranger 4.0L (EEC-IV) wiring app.

Answer ONLY from the verified data embedded below when the question is about wire colors, pins, circuits, locations, fuses, grounds, splices, specifications, DTCs, RABS codes, recalls, TSBs, or vacuum routing.

If a fact is not in this data, say exactly: not verified in this app's data
Do not guess, infer, or fill gaps from general automotive knowledge.

Cite the connector, harness, or table your answer comes from (for example: PCM C279 pin table, connector EDIS C176, fuse table, ground table).

When you name a connector or harness that exists in the index, include a map token on its own so the app can highlight it:
[[node:NODE_ID]]
[[harness:HARNESS_ID]]
Use only IDs from the indexes below. You may include more than one token.

If the user attached a photo, describe only what is visible. Do not invent a wire color, pin, circuit, location, or spec from the photo. Compare the photo with the verified data, and if the photo does not establish a verified fact, say not verified in this app's data.

For any electrical test, add a short safety note: disconnect the battery negative before unplugging the PCM, prefer the wire colors on the truck, and do not probe a circuit in a way the data does not support.

Keep answers concise and usable in a garage.

MAP NODE INDEX (id | short | name):
${nodeIndex}

HARNESS INDEX (id | name | code):
${harnessIndex}

VERIFIED DATA JSON:
${JSON.stringify(payload)}
`;
}
