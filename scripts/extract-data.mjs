import fs from "node:fs";
import path from "node:path";

const srcPath = process.argv[2] ?? "/tmp/ranger-src/canvas-source-live.txt";
const outDir = process.argv[3] ?? path.resolve("src/data");

const raw = fs.readFileSync(srcPath, "utf8");
const start = raw.indexOf("type Pin = {");
const face = raw.indexOf("function ConnectorFace(");
const mapTypes = raw.indexOf('type NodeKind = "module"');
const mapFn = raw.indexOf("function TopDownHarnessMap(");
if (start < 0 || face < 0 || mapTypes < 0 || mapFn < 0) {
  throw new Error("Could not locate data blocks in canvas source");
}

let blockA = raw.slice(start, face).trimEnd();
let blockB = raw.slice(mapTypes, mapFn).trimEnd();

function exportConsts(src) {
  return src
    .replace(/^type /gm, "export type ")
    .replace(/^const /gm, "export const ")
    .replace(/^function /gm, "export function ");
}

const wiring = `/* Extracted verbatim from the 1994 Ranger 4.0L wiring canvas source. Do not edit values. */\n\n${exportConsts(blockA)}\n\n${exportConsts(blockB)}\n`;

fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(path.join(outDir, "wiring.ts"), wiring);

const appStart = raw.indexOf("export default function App()");
const app = raw.slice(appStart);

function sliceBetween(src, from, to) {
  const a = src.indexOf(from);
  const b = src.indexOf(to, a + from.length);
  if (a < 0 || b < 0) throw new Error(`slice failed: ${from} .. ${to}`);
  return src.slice(a, b);
}

const sourcesBlock = sliceBetween(app, "sources={[", "]}");
const sourceUrls = [...sourcesBlock.matchAll(/"([^"]+)"/g)].map((m) => m[1]);

function rowsAfter(headingNeedle, occurrence = 0) {
  let idx = -1;
  for (let i = 0; i <= occurrence; i++) {
    idx = app.indexOf(headingNeedle, idx + 1);
    if (idx < 0) throw new Error(`heading not found: ${headingNeedle}`);
  }
  const rowsIdx = app.indexOf("rows={[", idx);
  if (rowsIdx < 0) throw new Error(`rows not found after ${headingNeedle}`);
  let i = rowsIdx + "rows={".length;
  let depth = 0;
  let started = false;
  for (; i < app.length; i++) {
    const ch = app[i];
    if (ch === "[") {
      depth++;
      started = true;
    } else if (ch === "]") {
      depth--;
      if (started && depth === 0) {
        return app.slice(rowsIdx + "rows={".length, i + 1);
      }
    }
  }
  throw new Error(`unclosed rows after ${headingNeedle}`);
}

const fuseRows = rowsAfter('heading="Engine & cab fuses, relays and Fuse Link C (1994 CHARM)"');
const solidRedRows = rowsAfter('heading="Solid-red (no stripe) wire audit');
const groundRows = rowsAfter('heading="Verified ground locations (G101-G203) & key splices (1994 CHARM)"', 0);
const spliceRows = rowsAfter('columns={["Key splice", "Harness & location (Operation CHARM)"]}');
const specRows = rowsAfter('heading="Electrical specifications & sensor test values"');
const dtcRows = rowsAfter('columns={["DTC", "Meaning (1994 Ranger 4.0L Operation CHARM)"]}');
const tsbRows = rowsAfter('heading="1994 Ford Ranger recalls & key electrical/powertrain TSBs (CHARM)"');
const vacSourceRows = rowsAfter('columns={["Figure", "Source"]}');

function textAfter(marker) {
  const i = app.indexOf(marker);
  if (i < 0) throw new Error(`text marker missing: ${marker}`);
  const startQuote = app.indexOf(">", i);
  // grab the JSX text node after the opening tag of Text
  const open = app.indexOf("<Text>", i);
  const close = app.indexOf("</Text>", open);
  if (open < 0 || close < 0) throw new Error(`Text block missing after ${marker}`);
  return app.slice(open + "<Text>".length, close).trim();
}

const koeoText = textAfter("EEC-IV KOEO Self-Test");
const rabsText = textAfter("RABS II Flash Codes");

function calloutBody(lead) {
  const i = app.indexOf(`lead="${lead}"`);
  if (i < 0) throw new Error(`callout missing: ${lead}`);
  const open = app.indexOf(">", i);
  const close = app.indexOf("</Callout>", open);
  return app.slice(open + 1, close).trim();
}

const fuseConflict = calloutBody("Source conflict: ignore FuseCheck 1993-1997");
const headlampNote = calloutBody("Headlamps are NOT solid red");
const vacuumGaps = calloutBody("Vacuum gaps");

const vacCaptions = {
  federal:
    "Federal (49 States) VECI label, calibration 4-57H-R10, code KKP. The label lists 4.0L, RFM104SAYF0A, RFM4.077GAEA, TWC/HO2S/MFI. Its vacuum routing shows A/C control, ACL bi-met, FPRC, PCV, two manifold vacuum ports, throttle body MV, CANP, canister, and the brake booster. It does not draw EGR or EVR. Source: CHARM Vacuum Schematics, Federal (49 States).",
  california:
    "California VECI label, calibration 4-57B-R10. The label lists 4.0L, RFM104SAYF0A, RFM4.028GEEA, TWC/HO2S/EGR/SFI. Its vacuum routing adds EGR and the EVR solenoid to the federal set of components. Source: CHARM Vacuum Schematics, California.",
  system:
    "CHARM Powertrain Management vacuum hose routing system diagram. It shows EGR and EVR, so it matches the California label layout rather than the federal labels. Treat it as the California routing unless your underhood label matches it.",
  distribution:
    "CHARM Vacuum Distribution: manifold fitting to the vacuum distribution block, check valve and vacuum reservoir, power brake booster, optional automatic transmission, speed control, and the HVAC vacuum control valve and outside/recirculation air door vacuum motor.",
  booster:
    "CHARM Vacuum Brake Booster: hose 381298 from vacuum fitting 9A474 on the intake, clamps 382984.",
};

// Confirm captions still match the source text exactly.
for (const [key, text] of Object.entries(vacCaptions)) {
  if (!app.includes(text)) throw new Error(`vacuum caption drifted: ${key}`);
}
if (!app.includes(koeoText) || !app.includes(rabsText)) {
  throw new Error("procedure text missing");
}

const gapsSection = sliceBetween(app, 'heading="What is still omitted / known gaps"', "</Section>");
const gapItems = [...gapsSection.matchAll(/title: "([^"]+)",\s*detail:\s*"([^"]+)",\s*status: \{ label: "([^"]+)", tone: "([^"]+)" \}/g)].map(
  (m) => ({ title: m[1], detail: m[2], status: m[3], tone: m[4] }),
);
if (gapItems.length !== 4) throw new Error(`expected 4 gap items, got ${gapItems.length}`);

const footerMatch = app.match(/Built Dec 31, 2026[\s\S]*?PCM\./);
if (!footerMatch) throw new Error("footer missing");

const reference = `/* Reference tables copied verbatim from the canvas page. Do not edit values. */

export const PAGE_SOURCES: string[] = ${JSON.stringify(sourceUrls, null, 2)};

export const FUSE_ROWS: string[][] = ${fuseRows};

export const FUSE_CONFLICT_NOTE = ${JSON.stringify(fuseConflict)};

export const HEADLAMP_SOLID_RED_NOTE = ${JSON.stringify(headlampNote)};

export const SOLID_RED_ROWS: string[][] = ${solidRedRows};

export const GROUND_ROWS: string[][] = ${groundRows};

export const SPLICE_ROWS: string[][] = ${spliceRows};

export const SPEC_ROWS: string[][] = ${specRows};

export const KOEO_PROCEDURE = ${JSON.stringify(koeoText)};

export const RABS_PROCEDURE = ${JSON.stringify(rabsText)};

export const DTC_ROWS: string[][] = ${dtcRows};

export const TSB_ROWS: string[][] = ${tsbRows};

export const VACUUM_FIGURE_SOURCES: string[][] = ${vacSourceRows};

export const VACUUM_CAPTIONS = ${JSON.stringify(vacCaptions, null, 2)} as const;

export const VACUUM_GAPS = ${JSON.stringify(vacuumGaps)};

export const KNOWN_GAPS: { title: string; detail: string; status: string; tone: string }[] = ${JSON.stringify(gapItems, null, 2)};

export const PAGE_FOOTER = ${JSON.stringify(footerMatch[0].replace(/\s+/g, " ").trim())};

export const PAGE_TITLE = "1994 Ford Ranger 4.0L wiring";

export const PAGE_SUMMARY =
  "Interactive top-down harness map for a US 1994 Ranger 4.0L (EEC-IV). Tap any harness line or connector dot on the truck to highlight where it runs and inspect verified pins, circuits, fuses and test specs.";
`;

fs.writeFileSync(path.join(outDir, "reference.ts"), reference);
console.log("wrote", path.join(outDir, "wiring.ts"), wiring.length);
console.log("wrote", path.join(outDir, "reference.ts"), reference.length);
console.log("sources", sourceUrls.length, "gaps", gapItems.length);
