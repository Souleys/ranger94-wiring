import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import { AccountBar } from "./components/AccountBar";
import { AllReadings } from "./components/AllReadings";
import { ChatSheet } from "./components/ChatSheet";
import { ConnectorFace } from "./components/ConnectorFace";
import { HarnessMap } from "./components/HarnessMap";
import { ReadingForm, type ReadingPrefill } from "./components/ReadingForm";
import { ReadingHistory } from "./components/ReadingHistory";
import { SkillsScreen } from "./components/SkillsScreen";
import { FigureZoom } from "./components/FigureZoom";
import { ToolsSheet } from "./components/ToolsSheet";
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
  type Hotspot,
  type VacView,
} from "./data/wiring";
import {
  DTC_ROWS,
  FUSE_CONFLICT_NOTE,
  FUSE_ROWS,
  GROUND_ROWS,
  HEADLAMP_SOLID_RED_NOTE,
  KNOWN_GAPS,
  KOEO_PROCEDURE,
  KOER_PROCEDURE,
  CODE_CLEARING,
  WIGGLE_AND_OUTPUT,
  DTC_LOOKUP_NOTES,
  PAGE_FOOTER,
  PAGE_SOURCES,
  PAGE_SUMMARY,
  PAGE_TITLE,
  RABS_PROCEDURE,
  SOLID_RED_ROWS,
  SPEC_ROWS,
  SPLICE_ROWS,
  TSB_ROWS,
  VACUUM_CAPTIONS,
  VACUUM_FIGURE_SOURCES,
  VACUUM_GAPS,
} from "./data/reference";
import { nodeIdsWithReadings, readingsForTarget, type MeterReading } from "./lib/readings";
import { useReadings } from "./lib/use-readings";
import { isOwnerUser } from "./lib/owner";
import { loadLocalDisabledBuiltins, loadLocalSkills } from "./lib/user-skills";
import { searchApp } from "./lib/search";
import { savePhotoLocal } from "./lib/photos";
import { loadTheme, saveTheme } from "./lib/garage-store";

const NV = "Not verified";

function CollapsibleBlock({
  title,
  defaultOpen = false,
  children,
}: {
  title: string;
  defaultOpen?: boolean;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="collapse">
      <button type="button" className="collapse-btn" onClick={() => setOpen(!open)}>
        <span>{title}</span>
        <span className="muted">{open ? "Hide" : "Show"}</span>
      </button>
      {open ? <div className="collapse-body">{children}</div> : null}
    </div>
  );
}

function PageSection({
  heading,
  caption,
  defaultOpen = true,
  children,
}: {
  heading: string;
  caption?: string;
  defaultOpen?: boolean;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <section className="section">
      <button type="button" className="section-head" onClick={() => setOpen(!open)}>
        <span>
          <span className="section-title">{heading}</span>
          {caption ? <span className="section-caption">{caption}</span> : null}
        </span>
        <span className="muted">{open ? "Hide" : "Show"}</span>
      </button>
      {open ? <div className="section-body">{children}</div> : null}
    </section>
  );
}

function DataTable({ columns, rows }: { columns: string[]; rows: string[][] }) {
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            {columns.map((col) => (
              <th key={col}>{col}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i}>
              {row.map((cell, j) => (
                <td key={j}>{cell}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function PropsList({ items }: { items: { label: string; value: string }[] }) {
  return (
    <dl className="props">
      {items.map((item) => (
        <div key={item.label}>
          <dt>{item.label}</dt>
          <dd>{item.value}</dd>
        </div>
      ))}
    </dl>
  );
}

function FactoryFigure({
  src,
  alt,
  spots,
  activeLabel,
  onPick,
}: {
  src: string;
  alt: string;
  spots: Hotspot[];
  activeLabel: string | null;
  onPick: (spot: Hotspot) => void;
}) {
  return (
    <FigureZoom>
      <div className="figure-stage">
        <img src={src} alt={alt} />
        {spots.map((spot) => (
          <button
            key={spot.label}
            type="button"
            aria-label={spot.label}
            title={spot.label}
            className={activeLabel === spot.label ? "hotspot active" : "hotspot"}
            style={{ left: `${spot.x}%`, top: `${spot.y}%`, width: `${spot.w}%`, height: `${spot.h}%` }}
            onClick={() => onPick(spot)}
          />
        ))}
      </div>
    </FigureZoom>
  );
}

export default function App() {
  const [selectedHarness, setSelectedHarness] = useState<string | null>(null);
  const [selectedNode, setSelectedNode] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedPin, setSelectedPin] = useState<number | null>(null);
  const [pcmPinFilter, setPcmPinFilter] = useState("used");
  const [figView, setFigView] = useState<"engine1" | "engine2">("engine1");
  const [figLabel, setFigLabel] = useState<string | null>(null);
  const [figNote, setFigNote] = useState<Hotspot | null>(null);
  const [vacView, setVacView] = useState<VacView>("federal");
  const [vacNote, setVacNote] = useState("egr");
  const [chatOpen, setChatOpen] = useState(false);
  const [signInRequest, setSignInRequest] = useState(0);
  const [skillsOpen, setSkillsOpen] = useState(false);
  const [toolsOpen, setToolsOpen] = useState(false);
  const [theme, setTheme] = useState<"dark" | "night">(() => loadTheme());
  const [chatSeed, setChatSeed] = useState<string | null>(null);
  const [readingPrefill, setReadingPrefill] = useState<ReadingPrefill | null>(null);
  const [editingReading, setEditingReading] = useState<MeterReading | null>(null);
  const meter = useReadings();

  const activeHarness = useMemo(
    () => (selectedHarness ? HARNESS_RUNS.find((h) => h.id === selectedHarness) ?? null : null),
    [selectedHarness],
  );
  const activeNode = useMemo(
    () => (selectedNode ? MAP_NODES.find((n) => n.id === selectedNode) ?? null : null),
    [selectedNode],
  );
  const activeConnector = useMemo(
    () => (activeNode?.connectorId ? CONNECTORS.find((c) => c.id === activeNode.connectorId) ?? null : null),
    [activeNode],
  );
  const activeLinks = useMemo(
    () => (selectedNode ? NODE_LINKS.filter((l) => l.from === selectedNode || l.to === selectedNode) : []),
    [selectedNode],
  );
  const searchMatches = useMemo(() => searchApp(searchQuery), [searchQuery]);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    saveTheme(theme);
  }, [theme]);
  const pcmShownPins = useMemo(
    () => PCM_PINS.filter((p) => (pcmPinFilter === "used" ? !p.function.startsWith("Not used") : true)),
    [pcmPinFilter],
  );

  function pickHarness(id: string) {
    setSelectedHarness(id);
    setSelectedNode(null);
    setSelectedPin(null);
    setChatOpen(false);
    document.getElementById("harness-map")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function pickNode(id: string) {
    const node = MAP_NODES.find((n) => n.id === id);
    setSelectedNode(id);
    setSelectedHarness(node ? node.harnesses[0] ?? null : null);
    setSelectedPin(null);
    setSearchQuery("");
    setChatOpen(false);
    document.getElementById("harness-map")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function clearAll() {
    setSelectedHarness(null);
    setSelectedNode(null);
    setSelectedPin(null);
    setSearchQuery("");
  }

  const consumeChatSeed = useCallback(() => setChatSeed(null), []);

  function openTest(prompt: string) {
    setChatSeed(prompt);
    setChatOpen(true);
  }

  function openLog(prefill: ReadingPrefill, existing: MeterReading | null = null) {
    setChatOpen(false);
    setEditingReading(existing);
    setReadingPrefill(prefill);
  }

  const readingDots = useMemo(() => nodeIdsWithReadings(meter.readings, MAP_NODES), [meter.readings]);

  const activePin =
    activeConnector && selectedPin !== null
      ? activeConnector.pins.find((p) => p.pin === selectedPin) ?? null
      : null;

  const vacSrc =
    vacView === "federal"
      ? "/figures/vacuum-veci-federal.png"
      : vacView === "california"
        ? "/figures/vacuum-veci-california.png"
        : vacView === "system"
          ? "/figures/vacuum-system-diagram.png"
          : vacView === "distribution"
            ? "/figures/vacuum-distribution.png"
            : "/figures/vacuum-brake-booster.png";

  const vacAlt =
    vacView === "federal"
      ? "1994 Ranger 4.0L federal vehicle emission control information label with vacuum hose routing, calibration 4-57H-R10 code KKP"
      : vacView === "california"
        ? "1994 Ranger 4.0L California vehicle emission control information label with vacuum hose routing, calibration 4-57B-R10"
        : vacView === "system"
          ? "1994 Ranger 4.0L vacuum hose routing system diagram"
          : vacView === "distribution"
            ? "1994 Ranger vacuum distribution diagram: manifold fitting, distribution block, reservoir, brake booster, HVAC controls"
            : "1994 Ranger power brake booster vacuum hose, fitting and clamps";

  return (
    <div className="app">
      <header className="top">
        <h1>{PAGE_TITLE}</h1>
        <p>{PAGE_SUMMARY}</p>
        <AccountBar
          email={meter.email}
          sync={meter.sync}
          openRequest={signInRequest}
          onSignedIn={() => void meter.refresh()}
        />
        {meter.authError ? <p className="banner">{meter.authError}</p> : null}
        <div className="chip-row">
          <button type="button" className="btn" onClick={() => setSkillsOpen(true)}>
            Skills
          </button>
          <button type="button" className="btn" onClick={() => setToolsOpen(true)}>
            Tools
          </button>
          <button type="button" className="btn" onClick={() => setTheme((value) => (value === "night" ? "dark" : "night"))}>
            {theme === "night" ? "Day colors" : "Night red"}
          </button>
        </div>
      </header>
      {meter.authToast ? (
        <div className="toast" role="status">
          {meter.authToast}
        </div>
      ) : null}

      <PageSection
        heading="Top-down harness map"
        caption="Tap a blue harness run or any connector dot on the truck to highlight it. Search below to jump straight to a connector or ground."
      >
        <div className="search-row">
          <label className="field">
            <span>Find connector</span>
            <input
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="Search PCM, YEL, circuit 361, pin 6, DTC 213..."
            />
          </label>
          {selectedHarness !== null || selectedNode !== null ? (
            <button type="button" className="btn quiet" onClick={clearAll}>
              Clear selection
            </button>
          ) : null}
        </div>

        {searchMatches.length > 0 ? (
          <div className="chip-row">
            {searchMatches.map((match) => (
              <button
                key={`${match.kind}-${match.id}-${match.label}`}
                type="button"
                className="chip"
                onClick={() => {
                  if (match.kind === "dtc") {
                    setToolsOpen(true);
                    return;
                  }
                  if (MAP_NODES.some((node) => node.id === match.id)) pickNode(match.id);
                }}
              >
                {match.label}
              </button>
            ))}
          </div>
        ) : null}

        <div id="harness-map">
          <HarnessMap
            selectedHarness={selectedHarness}
            selectedNode={selectedNode}
            readingNodeIds={readingDots}
            onSelectHarness={pickHarness}
            onSelectNode={pickNode}
          />
        </div>

        <div className="legend">
          <span>
            <i className="swatch line" /> Harness run (approximate routing between verified CHARM locations)
          </span>
          <span>
            <i className="swatch amber" /> Connected endpoint
          </span>
          <span>
            <i className="swatch ground" /> Ground point
          </span>
          <span>
            <i className="swatch reading" /> Has a saved reading
          </span>
        </div>

        <div className="chip-row">
          {HARNESS_RUNS.map((harness) => {
            const active = selectedHarness === harness.id && selectedNode === null;
            return (
              <button
                key={harness.id}
                type="button"
                className={active ? "chip active" : "chip"}
                style={active ? { borderColor: harness.accent } : undefined}
                onClick={() => pickHarness(harness.id)}
              >
                {harness.name}
              </button>
            );
          })}
        </div>

        {activeHarness && !activeNode ? (
          <div className="panel">
            <div className="panel-head">
              <div>
                <div className="panel-title">{activeHarness.name}</div>
                <div className="muted">Ford wire assembly: {activeHarness.code}</div>
              </div>
              <button type="button" className="btn quiet" onClick={clearAll}>
                Clear
              </button>
            </div>
            <p>{activeHarness.feeds}</p>
            <p className="muted">Routing note: {activeHarness.approxNote}</p>
            <div className="chip-row">
              <button
                type="button"
                className="btn primary"
                onClick={() =>
                  openLog({
                    target_type: "harness",
                    target_id: activeHarness.id,
                    label: activeHarness.name,
                    probe_from: activeHarness.name,
                    probe_to: "",
                  })
                }
              >
                Log reading
              </button>
              <button
                type="button"
                className="btn"
                onClick={() => openTest(`How to test harness ${activeHarness.name} (${activeHarness.id}, ${activeHarness.code}).`)}
              >
                How to test this
              </button>
            </div>
            <ReadingHistory
              readings={readingsForTarget(meter.readings, { harnessId: activeHarness.id })}
              onEdit={(reading) =>
                openLog(
                  {
                    target_type: reading.target_type,
                    target_id: reading.target_id,
                    label: activeHarness.name,
                    pin: reading.pin,
                    circuit: reading.circuit,
                    probe_from: reading.probe_from,
                    probe_to: reading.probe_to,
                  },
                  reading,
                )
              }
              onDelete={(reading) => {
                if (window.confirm("Delete this reading?")) void meter.remove(reading.client_id);
              }}
            />
            <div className="subhead">Connectors, junctions & grounds on this harness (tap one to trace its circuits):</div>
            <div className="node-grid">
              {activeHarness.nodes.map((nid) => {
                const node = MAP_NODES.find((item) => item.id === nid);
                if (!node) return null;
                return (
                  <button key={node.id} type="button" className="node-card" onClick={() => pickNode(node.id)}>
                    <strong>{node.name}</strong>
                    <span>{node.location}</span>
                  </button>
                );
              })}
            </div>
          </div>
        ) : null}

        {activeNode ? (
          <div className="panel">
            <div className="panel-head">
              <div>
                <div className="panel-title">{activeNode.name}</div>
                <div className="chip-row">
                  {activeNode.harnesses.map((hid) => {
                    const harness = HARNESS_RUNS.find((item) => item.id === hid);
                    if (!harness) return null;
                    return (
                      <button key={hid} type="button" className="chip small" onClick={() => pickHarness(hid)}>
                        Harness: {harness.name} ({harness.code})
                      </button>
                    );
                  })}
                </div>
              </div>
              <button type="button" className="btn quiet" onClick={clearAll}>
                Clear
              </button>
            </div>

            <PropsList
              items={[
                { label: "What it does", value: activeNode.does },
                { label: "Verified location", value: activeNode.location },
                {
                  label: "Routing note",
                  value: "Endpoints and wire colors are verified; curved line shapes on the truck are approximate routing.",
                },
              ]}
            />

            {activeLinks.length > 0 ? (
              <div>
                <div className="subhead">Connected on this truck (tap to jump):</div>
                <div className="chip-row">
                  {activeLinks.map((link, idx) => {
                    const otherId = link.from === activeNode.id ? link.to : link.from;
                    const other = MAP_NODES.find((item) => item.id === otherId);
                    if (!other) return null;
                    return (
                      <button key={idx} type="button" className="chip" onClick={() => pickNode(other.id)}>
                        {other.short} · {link.wire}
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : null}

            {activeConnector && activeConnector.pins.length > 0 ? (
              <CollapsibleBlock title={`Illustrated pin face & pinout (${activeConnector.pins.length} pins)`} defaultOpen>
                <ConnectorFace
                  pins={activeConnector.id === "pcm" ? pcmShownPins : activeConnector.pins}
                  selectedPin={selectedPin}
                  onSelectPin={setSelectedPin}
                />
                {activeConnector.id === "pcm" ? (
                  <div className="seg">
                    <button
                      type="button"
                      className={pcmPinFilter === "used" ? "seg-btn active" : "seg-btn"}
                      onClick={() => setPcmPinFilter("used")}
                    >
                      Used pins
                    </button>
                    <button
                      type="button"
                      className={pcmPinFilter === "all" ? "seg-btn active" : "seg-btn"}
                      onClick={() => setPcmPinFilter("all")}
                    >
                      All 60
                    </button>
                  </div>
                ) : null}
                {activePin ? (
                  <>
                    <PropsList
                      items={[
                        { label: "Pin", value: String(activePin.pin) },
                        { label: "Wire color", value: activePin.color },
                        { label: "Function", value: activePin.function },
                        { label: "Route", value: activePin.route },
                        { label: "Controls", value: activePin.controls },
                      ]}
                    />
                    <div className="chip-row">
                      <button
                        type="button"
                        className="btn primary"
                        onClick={() =>
                          openLog({
                            target_type: "pin",
                            target_id: `${activeConnector.id}:${activePin.pin}`,
                            label: `${activeConnector.name} pin ${activePin.pin} ${activePin.color}`,
                            pin: String(activePin.pin),
                            circuit: activePin.function,
                            probe_from: `${activeConnector.name} pin ${activePin.pin} (${activePin.color})`,
                            probe_to: "Ground or the other end of this circuit, as the test requires",
                          })
                        }
                      >
                        Log pin reading
                      </button>
                      <button
                        type="button"
                        className="btn"
                        onClick={() =>
                          openTest(
                            `How to test ${activeConnector.name} pin ${activePin.pin}, wire ${activePin.color}, function ${activePin.function}.`,
                          )
                        }
                      >
                        How to test this
                      </button>
                    </div>
                  </>
                ) : (
                  <p className="muted">Tap a pin on the connector face to read its color, circuit and function.</p>
                )}
                <DataTable
                  columns={["Pin", "Color", "Function", "Route", "Controls"]}
                  rows={(activeConnector.id === "pcm" ? pcmShownPins : activeConnector.pins).map((pin) => [
                    String(pin.pin),
                    pin.color,
                    pin.function,
                    pin.route,
                    pin.controls,
                  ])}
                />
              </CollapsibleBlock>
            ) : null}

            <div className="chip-row">
              <button
                type="button"
                className="btn primary"
                onClick={() =>
                  openLog({
                    target_type: activeNode.kind === "ground" ? "ground" : activeConnector ? "connector" : "component",
                    target_id: activeConnector?.id ?? activeNode.id,
                    label: activeNode.name,
                    probe_from: activeNode.name,
                    probe_to: activeNode.kind === "ground" ? "Battery negative or the circuit ground" : "",
                  })
                }
              >
                Log reading
              </button>
              <button
                type="button"
                className="btn"
                onClick={() => openTest(`How to test ${activeNode.name} (${activeNode.id}).`)}
              >
                How to test this
              </button>
            </div>
            <ReadingHistory
              readings={readingsForTarget(meter.readings, {
                nodeId: activeNode.id,
                connectorId: activeConnector?.id ?? null,
              })}
              onEdit={(reading) =>
                openLog(
                  {
                    target_type: reading.target_type,
                    target_id: reading.target_id,
                    label: activeNode.name,
                    pin: reading.pin,
                    circuit: reading.circuit,
                    probe_from: reading.probe_from,
                    probe_to: reading.probe_to,
                  },
                  reading,
                )
              }
              onDelete={(reading) => {
                if (window.confirm("Delete this reading?")) void meter.remove(reading.client_id);
              }}
            />

            <CollapsibleBlock
              title="Verified circuits & routing"
              defaultOpen={!activeConnector || activeConnector.pins.length === 0}
            >
              {activeNode.circuits && activeNode.circuits.length > 0 ? (
                <div className="circuit-actions">
                  <DataTable columns={["Circuit", "Color", "From", "To", "Purpose"]} rows={activeNode.circuits} />
                  {activeNode.circuits.map((row) => (
                    <div key={row.join("|")} className="chip-row">
                      <button
                        type="button"
                        className="btn"
                        onClick={() =>
                          openLog({
                            target_type: "circuit",
                            target_id: activeNode.id,
                            label: `${activeNode.name} · ${row[0]} ${row[1]}`,
                            circuit: row[0],
                            probe_from: `${row[2]} (${row[1]})`,
                            probe_to: row[3],
                          })
                        }
                      >
                        Log {row[0]}
                      </button>
                      <button
                        type="button"
                        className="btn"
                        onClick={() =>
                          openTest(`How to test circuit ${row[0]}, color ${row[1]}, from ${row[2]} to ${row[3]}, on ${activeNode.name}.`)
                        }
                      >
                        How to test {row[0]}
                      </button>
                    </div>
                  ))}
                </div>
              ) : activeLinks.length > 0 ? (
                <DataTable
                  columns={["Wire / Circuit", "Connected to", "Purpose", "Source"]}
                  rows={activeLinks.map((link) => {
                    const otherId = link.from === activeNode.id ? link.to : link.from;
                    const other = MAP_NODES.find((item) => item.id === otherId);
                    return [link.wire, other ? other.name : otherId, link.purpose, link.source];
                  })}
                />
              ) : activeConnector && activeConnector.routes.length > 0 ? (
                <ul className="plain-list">
                  {activeConnector.routes.map((route) => (
                    <li key={route}>{route}</li>
                  ))}
                </ul>
              ) : (
                <p>{NV}</p>
              )}
            </CollapsibleBlock>

            <CollapsibleBlock title="Fuse / relay & ground">
              <PropsList
                items={[
                  { label: "Fuse / relay", value: activeNode.fuse ?? NV },
                  { label: "Ground", value: activeNode.ground ?? NV },
                ]}
              />
              <div className="chip-row">
                {activeNode.fuse ? (
                  <button
                    type="button"
                    className="btn"
                    onClick={() =>
                      openLog({
                        target_type: "fuse",
                        target_id: activeNode.id,
                        label: `${activeNode.name} fuse / relay`,
                        probe_from: activeNode.fuse,
                        probe_to: activeNode.name,
                      })
                    }
                  >
                    Log fuse reading
                  </button>
                ) : null}
                {activeNode.ground ? (
                  <button
                    type="button"
                    className="btn"
                    onClick={() =>
                      openLog({
                        target_type: "ground",
                        target_id: activeNode.id,
                        label: `${activeNode.name} ground`,
                        measurement: "ohms",
                        key_state: "battery_disconnected",
                        probe_from: activeNode.name,
                        probe_to: activeNode.ground,
                      })
                    }
                  >
                    Log ground reading
                  </button>
                ) : null}
              </div>
            </CollapsibleBlock>

            <CollapsibleBlock title="Specs, test values & related DTCs">
              <PropsList
                items={[
                  { label: "Specs & test values", value: activeNode.specs ?? NV },
                  { label: "Related DTCs", value: activeNode.dtcs ?? NV },
                ]}
              />
            </CollapsibleBlock>

            <CollapsibleBlock title="Known issues / TSBs, vacuum links & sources">
              <PropsList
                items={[
                  { label: "Common failures / TSBs", value: activeNode.failures ?? NV },
                  { label: "Vacuum links", value: activeNode.vacuum ?? "None recorded for this item." },
                  { label: "Sources", value: activeNode.sources },
                ]}
              />
              {activeConnector && activeConnector.gaps.length > 0 ? (
                <div className="callout warn">
                  <strong>Known gaps / not invented</strong>
                  <p>{activeConnector.gaps.join(" · ")}</p>
                </div>
              ) : null}
            </CollapsibleBlock>
          </div>
        ) : null}
      </PageSection>

      <PageSection
        heading="Factory location figures (1994 CHARM)"
        caption="Clean factory 4.0L engine-bay component-location figures, viewed from the front of the vehicle (front at bottom; driver/LH on the right). Tap a label or button to outline it."
        defaultOpen={false}
      >
        <div className="seg">
          <button
            type="button"
            className={figView === "engine1" ? "seg-btn active" : "seg-btn"}
            onClick={() => {
              setFigView("engine1");
              setFigLabel(null);
              setFigNote(null);
            }}
          >
            Engine components
          </button>
          <button
            type="button"
            className={figView === "engine2" ? "seg-btn active" : "seg-btn"}
            onClick={() => {
              setFigView("engine2");
              setFigLabel(null);
              setFigNote(null);
            }}
          >
            Compartment equipment
          </button>
        </div>
        {figView === "engine1" ? (
          <FactoryFigure
            src="/figures/engine-view-1.png"
            alt="1994 Ford Ranger 4.0L engine compartment component locations, engine view, from Operation CHARM"
            spots={ENGINE_VIEW_1}
            activeLabel={figLabel}
            onPick={(spot) => {
              setFigLabel(spot.label);
              setFigNote(spot);
            }}
          />
        ) : (
          <FactoryFigure
            src="/figures/engine-view-2.png"
            alt="1994 Ford Ranger 4.0L engine compartment component locations, equipment view, from Operation CHARM"
            spots={ENGINE_VIEW_2}
            activeLabel={figLabel}
            onPick={(spot) => {
              setFigLabel(spot.label);
              setFigNote(spot);
            }}
          />
        )}
        {figNote ? (
          <div className="callout">
            <strong>{figNote.label}</strong>
            <p>{figNote.note}</p>
          </div>
        ) : null}
        <div className="chip-row">
          {(figView === "engine1" ? ENGINE_VIEW_1 : ENGINE_VIEW_2).map((spot) => (
            <button
              key={spot.label}
              type="button"
              className={figLabel === spot.label ? "chip active" : "chip"}
              onClick={() => {
                setFigLabel(spot.label);
                setFigNote(spot);
              }}
            >
              {spot.label}
            </button>
          ))}
        </div>
      </PageSection>

      <PageSection
        heading="60-pin PCM pinout & California (SFI) differences"
        caption="Full federal MFI 60-pin EEC-IV table (C279) plus the 23 pins that differ on California SFI trucks."
        defaultOpen={false}
      >
        <div className="seg">
          <button
            type="button"
            className={pcmPinFilter === "used" ? "seg-btn active" : "seg-btn"}
            onClick={() => setPcmPinFilter("used")}
          >
            Used federal pins
          </button>
          <button
            type="button"
            className={pcmPinFilter === "all" ? "seg-btn active" : "seg-btn"}
            onClick={() => setPcmPinFilter("all")}
          >
            All 60 pins
          </button>
        </div>
        <DataTable
          columns={["Pin", "Color", "Function", "Route", "Controls"]}
          rows={pcmShownPins.map((pin) => [String(pin.pin), pin.color, pin.function, pin.route, pin.controls])}
        />
        <p>California (SFI) PCM pin differences (sequential injection, cam sensor & PFE EGR):</p>
        <DataTable columns={["Pin", "Color (ckt)", "California function"]} rows={CA_PCM_DIFF} />
      </PageSection>

      <PageSection heading="Engine & cab fuses, relays and Fuse Link C (1994 CHARM)" defaultOpen={false}>
        <DataTable columns={["Box", "ID", "Rating", "Circuit (Operation CHARM 1994)"]} rows={FUSE_ROWS} />
        <div className="callout warn">
          <strong>Source conflict: ignore FuseCheck 1993-1997</strong>
          <p>{FUSE_CONFLICT_NOTE}</p>
        </div>
      </PageSection>

      <PageSection
        heading="Solid-red (no stripe) wire audit — donor harness behind radiator"
        caption="Every verified solid-RED circuit on a 1994 Ranger 4.0L from CHARM + 1994 Haynes pages 12-25 and 12-26."
        defaultOpen={false}
      >
        <div className="callout">
          <strong>Headlamps are NOT solid red</strong>
          <p>{HEADLAMP_SOLID_RED_NOTE}</p>
        </div>
        <DataTable
          columns={["Solid RED circuit", "Where it runs", "How to confirm with multimeter (battery disconnected)"]}
          rows={SOLID_RED_ROWS}
        />
      </PageSection>

      <PageSection
        heading="Verified ground locations (G101-G203) & key splices (1994 CHARM)"
        caption="All 9 factory ground points — verified identical on both 2WD and 4WD 1994 Ranger 4.0L CHARM manuals."
        defaultOpen={false}
      >
        <DataTable columns={["Ground", "Factory location (CHARM)", "Key circuits / nearby splices"]} rows={GROUND_ROWS} />
        <DataTable columns={["Key splice", "Harness & location (Operation CHARM)"]} rows={SPLICE_ROWS} />
      </PageSection>

      <PageSection
        heading="Electrical specifications & sensor test values"
        caption="Verified factory CHARM specifications plus EasyAutoDiagnostics & The Ranger Station 4.0L OHV values."
        defaultOpen={false}
      >
        <DataTable columns={["Component / parameter", "Verified specification", "Source"]} rows={SPEC_ROWS} />
      </PageSection>

      <PageSection heading="EEC-IV self-test, 3-digit DTCs & RABS II flash codes (1994 CHARM)" defaultOpen={false}>
        <p>{KOEO_PROCEDURE}</p>
        <p>{KOER_PROCEDURE}</p>
        <p>{CODE_CLEARING}</p>
        <p>{WIGGLE_AND_OUTPUT}</p>
        <p>{RABS_PROCEDURE}</p>
        <p className="muted">{DTC_LOOKUP_NOTES}</p>
        <DataTable columns={["DTC", "Meaning (1994 Ranger 4.0L Operation CHARM)"]} rows={DTC_ROWS} />
      </PageSection>

      <PageSection heading="1994 Ford Ranger recalls & key electrical/powertrain TSBs (CHARM)" defaultOpen={false}>
        <DataTable columns={["Type / ID", "Title (Operation CHARM 1994 Ranger 4.0L)"]} rows={TSB_ROWS} />
      </PageSection>

      <PageSection
        heading="Vacuum diagrams (1994 CHARM)"
        caption="Factory vacuum figures for the 1994 Ranger 4.0L. Pinch to zoom."
        defaultOpen={false}
      >
        <div className="seg wrap">
          {(
            [
              ["federal", "Federal VECI label"],
              ["california", "California VECI label"],
              ["system", "Hose routing diagram"],
              ["distribution", "Vacuum distribution"],
              ["booster", "Brake booster hose"],
            ] as const
          ).map(([value, label]) => (
            <button
              key={value}
              type="button"
              className={vacView === value ? "seg-btn active" : "seg-btn"}
              onClick={() => setVacView(value)}
            >
              {label}
            </button>
          ))}
        </div>
        <FigureZoom>
          <img src={vacSrc} alt={vacAlt} />
        </FigureZoom>
        <p>{VACUUM_CAPTIONS[vacView]}</p>
        <div className="seg wrap">
          {VACUUM_NOTES.map((note) => (
            <button
              key={note.id}
              type="button"
              className={vacNote === note.id ? "seg-btn active" : "seg-btn"}
              onClick={() => setVacNote(note.id)}
            >
              {note.name}
            </button>
          ))}
        </div>
        {VACUUM_NOTES.filter((note) => note.id === vacNote).map((note) => (
          <div key={note.id} className="callout">
            <strong>{note.name}</strong>
            <p>{note.text}</p>
          </div>
        ))}
        <DataTable columns={["Figure", "Source"]} rows={VACUUM_FIGURE_SOURCES} />
        <div className="callout warn">
          <strong>Vacuum gaps</strong>
          <p>{VACUUM_GAPS}</p>
        </div>
      </PageSection>

      <PageSection heading="All readings" caption="Newest first. Filter the list or export a CSV." defaultOpen={false}>
        <AllReadings
          readings={meter.readings}
          onEdit={(reading) =>
            openLog(
              {
                target_type: reading.target_type,
                target_id: reading.target_id,
                label: `${reading.target_type} ${reading.target_id}`,
                pin: reading.pin,
                circuit: reading.circuit,
                probe_from: reading.probe_from,
                probe_to: reading.probe_to,
              },
              reading,
            )
          }
          onDelete={(reading) => {
            if (window.confirm("Delete this reading?")) void meter.remove(reading.client_id);
          }}
        />
      </PageSection>

      <PageSection heading="What is still omitted / known gaps" defaultOpen={false}>
        <ul className="gap-list">
          {KNOWN_GAPS.map((gap) => (
            <li key={gap.title}>
              <strong>{gap.title}</strong>
              <span className="tag">{gap.status}</span>
              <p>{gap.detail}</p>
            </li>
          ))}
        </ul>
        <p className="muted">Ready for questions. Name a marker, pin, symptom or circuit and we drill into verified facts only.</p>
      </PageSection>

      <footer className="footer">
        <p>{PAGE_FOOTER}</p>
        <ul>
          {PAGE_SOURCES.map((source) => (
            <li key={source}>
              <a href={source} target="_blank" rel="noreferrer">
                {source}
              </a>
            </li>
          ))}
        </ul>
      </footer>

      <button type="button" className="chat-fab" onClick={() => setChatOpen(true)}>
        Chat
      </button>
      <ChatSheet
        open={chatOpen}
        seed={chatSeed}
        context={{
          accessToken: meter.accessToken,
          selected: {
            nodeId: selectedNode,
            connectorId: activeConnector?.id ?? null,
            harnessId: selectedHarness,
            pin: selectedPin !== null ? String(selectedPin) : null,
          },
          readings: readingsForTarget(meter.readings, {
            nodeId: selectedNode,
            connectorId: activeConnector?.id ?? null,
            harnessId: selectedNode ? null : selectedHarness,
            pin: selectedPin !== null ? String(selectedPin) : null,
          }),
          disabledBuiltins: loadLocalDisabledBuiltins(),
          localSkills: isOwnerUser(meter.userId) ? [] : loadLocalSkills(),
        }}
        onClose={() => setChatOpen(false)}
        onPickNode={pickNode}
        onPickHarness={pickHarness}
        onLogReading={(prefill) => openLog(prefill)}
        onSaveReading={(draft) => meter.save(draft)}
        onSignIn={() => {
          setChatOpen(false);
          setSignInRequest((value) => value + 1);
        }}
        onSeedConsumed={consumeChatSeed}
      />
      <SkillsScreen open={skillsOpen} signedIn={Boolean(meter.email)} syncSkills={isOwnerUser(meter.userId)} onClose={() => setSkillsOpen(false)} />
      <ToolsSheet open={toolsOpen} readings={meter.readings} onClose={() => setToolsOpen(false)} />
      {readingPrefill ? (
        <ReadingForm
          prefill={readingPrefill}
          existing={editingReading}
          onCancel={() => {
            setReadingPrefill(null);
            setEditingReading(null);
          }}
          onSave={async (draft, photo) => {
            const reading = await meter.save(draft);
            if (photo && reading) {
              await savePhotoLocal({ readingId: reading.client_id, targetId: reading.target_id, blob: photo });
            }
            setReadingPrefill(null);
            setEditingReading(null);
          }}
        />
      ) : null}
    </div>
  );
}
