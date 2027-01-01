import { useEffect, useMemo, useState } from "react";
import {
  ANECDOTAL_ROWS,
  BODY_PINOUTS,
  BULB_ROWS,
  C105_PINS,
  CAB_PINOUTS,
  CHARGING_ROWS,
  CONFLICT_ROWS,
  DRIVELINE_ROWS,
  GAP_ROWS,
  RADIO_SECONDARY,
  RELAY_ROWS,
  TORQUE_ROWS,
  WIRE_CANDIDATES,
} from "../data/overnight";
import { DTC_LOOKUP_NOTES, DTC_ROWS } from "../data/reference";
import { CONNECTORS } from "../data/wiring";
import {
  loadActiveVehicle,
  loadJobs,
  loadMaintenance,
  loadVehicles,
  saveActiveVehicle,
  saveJobs,
  saveMaintenance,
  saveVehicles,
  type JobRecord,
  type MaintenanceRecord,
  type VehicleRecord,
} from "../lib/garage-store";
import { formatReadingValue, readingToCsv, type MeterReading } from "../lib/readings";
import { verdictForReading } from "../lib/spec-verdict";
import { SYMPTOM_TREES } from "../lib/trees";

type Tab =
  | "wire"
  | "dtc"
  | "trees"
  | "jobs"
  | "parts"
  | "maint"
  | "timer"
  | "trend"
  | "print"
  | "share"
  | "meter"
  | "vehicle"
  | "data";

type Props = {
  open: boolean;
  readings: MeterReading[];
  onClose: () => void;
};

const TABS: { id: Tab; label: string }[] = [
  { id: "wire", label: "Wire ID" },
  { id: "dtc", label: "DTC" },
  { id: "trees", label: "Symptoms" },
  { id: "jobs", label: "Jobs" },
  { id: "parts", label: "Parts" },
  { id: "maint", label: "Log" },
  { id: "timer", label: "Timer" },
  { id: "trend", label: "Trends" },
  { id: "print", label: "Print" },
  { id: "share", label: "Share" },
  { id: "meter", label: "Meter" },
  { id: "vehicle", label: "Vehicle" },
  { id: "data", label: "Data" },
];

function shareText(text: string) {
  if (navigator.share) {
    void navigator.share({ text });
    return;
  }
  void navigator.clipboard?.writeText(text);
}

export function ToolsSheet({ open, readings, onClose }: Props) {
  const [tab, setTab] = useState<Tab>("wire");
  const [color, setColor] = useState("R");
  const [stripe, setStripe] = useState("");
  const [location, setLocation] = useState("");
  const [dtc, setDtc] = useState("");
  const [treeId, setTreeId] = useState(SYMPTOM_TREES[0].id);
  const [jobs, setJobs] = useState<JobRecord[]>([]);
  const [jobTitle, setJobTitle] = useState("");
  const [maint, setMaint] = useState<MaintenanceRecord[]>([]);
  const [maintTitle, setMaintTitle] = useState("");
  const [seconds, setSeconds] = useState(0);
  const [running, setRunning] = useState(false);
  const [connectorId, setConnectorId] = useState(CONNECTORS[0]?.id ?? "");
  const [vehicles, setVehicles] = useState<VehicleRecord[]>([]);
  const [vehicleName, setVehicleName] = useState("");
  const [meterNote, setMeterNote] = useState("Checking Bluetooth support…");
  const bluetoothOk = typeof navigator !== "undefined" && "bluetooth" in navigator;
  const speechOk =
    typeof window !== "undefined" && ("SpeechRecognition" in window || "webkitSpeechRecognition" in window);

  useEffect(() => {
    if (!open) return;
    setJobs(loadJobs());
    setMaint(loadMaintenance());
    setVehicles(loadVehicles());
  }, [open]);

  useEffect(() => {
    if (!running) return;
    const timer = window.setInterval(() => setSeconds((value) => value + 1), 1000);
    return () => window.clearInterval(timer);
  }, [running]);

  useEffect(() => {
    if (!bluetoothOk) {
      setMeterNote("Web Bluetooth is not available in this browser. iPhone Safari cannot read a Bluetooth meter. Type the reading instead.");
    } else {
      setMeterNote("Web Bluetooth is available. Live decoding for a specific meter model is not verified in this app's data, so a paired meter is identified only. Type or dictate the value to log it.");
    }
  }, [bluetoothOk]);

  const wireHits = useMemo(() => {
    const colorQ = color.trim().toUpperCase();
    const stripeQ = stripe.trim().toUpperCase();
    const loc = location.trim().toLowerCase();
    return WIRE_CANDIDATES.filter((item) => {
      if (colorQ && item.color.toUpperCase() !== colorQ && !item.color.toUpperCase().includes(colorQ)) return false;
      if (stripeQ) return false;
      if (loc && !item.where.toLowerCase().includes(loc)) return false;
      return true;
    });
  }, [color, stripe, location]);

  const dtcHits = DTC_ROWS.filter((row) => !dtc.trim() || row[0].includes(dtc.trim()) || row[1].toLowerCase().includes(dtc.trim().toLowerCase()));
  const tree = SYMPTOM_TREES.find((item) => item.id === treeId) ?? SYMPTOM_TREES[0];
  const connector = CONNECTORS.find((item) => item.id === connectorId) ?? CONNECTORS[0];

  const trendGroups = useMemo(() => {
    const groups = new Map<string, MeterReading[]>();
    for (const reading of readings) {
      if (reading.value === null) continue;
      const key = `${reading.target_id}|${reading.pin ?? ""}|${reading.measurement}`;
      groups.set(key, [...(groups.get(key) ?? []), reading]);
    }
    return [...groups.entries()].filter(([, rows]) => rows.length > 1);
  }, [readings]);

  if (!open) return null;

  return (
    <div className="reading-sheet" role="dialog" aria-modal="true" aria-label="Garage tools">
      <header className="chat-head">
        <div>
          <strong>Garage tools</strong>
          <div className="muted">Offline where the phone allows it</div>
        </div>
        <button type="button" className="btn quiet" onClick={onClose}>
          Close
        </button>
      </header>
      <div className="tools-body">
        <div className="seg wrap">
          {TABS.map((item) => (
            <button key={item.id} type="button" className={tab === item.id ? "seg-btn active" : "seg-btn"} onClick={() => setTab(item.id)}>
              {item.label}
            </button>
          ))}
        </div>

        {tab === "wire" ? (
          <section className="tool-block">
            <p className="muted">Candidates come only from verified solid-red circuits. A stripe means it is not one of these solid-red candidates.</p>
            <label className="field"><span>Color</span><input value={color} onChange={(e) => setColor(e.target.value)} placeholder="R" /></label>
            <label className="field"><span>Stripe</span><input value={stripe} onChange={(e) => setStripe(e.target.value)} placeholder="none" /></label>
            <label className="field"><span>Location</span><input value={location} onChange={(e) => setLocation(e.target.value)} placeholder="bulkhead, cab, mirror" /></label>
            <p className="muted">Gauge is not in the verified overnight data, so it is not used as a filter.</p>
            {wireHits.length === 0 ? <p>No verified candidate. Cap and meter before splicing.</p> : null}
            {wireHits.map((item) => (
              <article key={item.circuit} className="reading-card">
                <strong>{item.circuit} ({item.color})</strong>
                <p>{item.where}</p>
                <p className="spec-note">{item.confirm}</p>
                <p className="muted">{item.source}</p>
              </article>
            ))}
          </section>
        ) : null}

        {tab === "dtc" ? (
          <section className="tool-block">
            <label className="field"><span>Code</span><input value={dtc} onChange={(e) => setDtc(e.target.value)} placeholder="213" /></label>
            <p className="muted">{DTC_LOOKUP_NOTES}</p>
            {dtcHits.map((row) => (
              <article key={row[0]} className="reading-card">
                <strong>{row[0]}</strong>
                <p>{row[1]}</p>
              </article>
            ))}
          </section>
        ) : null}

        {tab === "trees" ? (
          <section className="tool-block">
            <div className="seg wrap">
              {SYMPTOM_TREES.map((item) => (
                <button key={item.id} type="button" className={treeId === item.id ? "seg-btn active" : "seg-btn"} onClick={() => setTreeId(item.id)}>
                  {item.title}
                </button>
              ))}
            </div>
            <ol>
              {tree.steps.map((step) => (
                <li key={step.text}>{step.text}</li>
              ))}
            </ol>
          </section>
        ) : null}

        {tab === "jobs" ? (
          <section className="tool-block">
            <label className="field"><span>New job</span><input value={jobTitle} onChange={(e) => setJobTitle(e.target.value)} placeholder="No-crank check" /></label>
            <button
              type="button"
              className="btn primary"
              onClick={() => {
                if (!jobTitle.trim()) return;
                const next = [{ id: crypto.randomUUID(), title: jobTitle.trim(), notes: "", steps: [], readingIds: [], updated_at: new Date().toISOString() }, ...jobs];
                setJobs(next);
                saveJobs(next);
                setJobTitle("");
              }}
            >
              Save job
            </button>
            {jobs.map((job) => (
              <article key={job.id} className="reading-card">
                <strong>{job.title}</strong>
                <textarea
                  value={job.notes}
                  onChange={(e) => {
                    const next = jobs.map((row) => (row.id === job.id ? { ...row, notes: e.target.value, updated_at: new Date().toISOString() } : row));
                    setJobs(next);
                    saveJobs(next);
                  }}
                  placeholder="Notes and readings stay on this phone"
                />
              </article>
            ))}
          </section>
        ) : null}

        {tab === "parts" ? (
          <section className="tool-block">
            <h3>Bulbs</h3>
            {BULB_ROWS.map((row) => <p key={row[0]}>{row[0]}: {row[1]} · {row[2]}</p>)}
            <h3>Torque</h3>
            {TORQUE_ROWS.map((row) => <p key={row[0]}>{row[0]}: {row[1]} · {row[2]}</p>)}
            <h3>Charging and relays</h3>
            {CHARGING_ROWS.map((row) => <p key={row[0]}>{row[0]}: {row[1]} · {row[2]}</p>)}
            {RELAY_ROWS.map((row) => <p key={row[0]}>{row[0]}: {row[1]} · {row[2]}</p>)}
          </section>
        ) : null}

        {tab === "maint" ? (
          <section className="tool-block">
            <label className="field"><span>Repair</span><input value={maintTitle} onChange={(e) => setMaintTitle(e.target.value)} /></label>
            <button
              type="button"
              className="btn primary"
              onClick={() => {
                if (!maintTitle.trim()) return;
                const next = [{ id: crypto.randomUUID(), date: new Date().toISOString(), title: maintTitle.trim(), parts: "", notes: "" }, ...maint];
                setMaint(next);
                saveMaintenance(next);
                setMaintTitle("");
              }}
            >
              Save repair
            </button>
            {maint.map((row) => <p key={row.id}>{new Date(row.date).toLocaleDateString()} · {row.title}</p>)}
          </section>
        ) : null}

        {tab === "timer" ? (
          <section className="tool-block">
            <p className="muted">No verified maximum cranking time is in this app's data. Use the timer to record how long you cranked, then log cranking voltage.</p>
            <p className="timer-readout">{seconds}s</p>
            <div className="chip-row">
              <button type="button" className="btn primary" onClick={() => setRunning((value) => !value)}>{running ? "Pause" : "Start"}</button>
              <button type="button" className="btn" onClick={() => { setRunning(false); setSeconds(0); }}>Reset</button>
            </div>
          </section>
        ) : null}

        {tab === "trend" ? (
          <section className="tool-block">
            {trendGroups.length === 0 ? <p className="muted">Log the same point more than once to see a trend.</p> : null}
            {trendGroups.map(([key, rows]) => {
              const values = rows.map((row) => row.value ?? 0);
              const max = Math.max(...values, 1);
              return (
                <article key={key} className="reading-card">
                  <strong>{key}</strong>
                  <div className="trend">
                    {rows.slice().reverse().map((row) => (
                      <span key={row.client_id} style={{ height: `${Math.max(8, ((row.value ?? 0) / max) * 64)}px` }} title={formatReadingValue(row)} />
                    ))}
                  </div>
                  {rows[0] ? <p className="muted">{verdictForReading(rows[0])?.detail ?? "No verified spec match."}</p> : null}
                </article>
              );
            })}
          </section>
        ) : null}

        {tab === "print" ? (
          <section className="tool-block print-sheet">
            <label className="field">
              <span>Connector</span>
              <select value={connector?.id} onChange={(e) => setConnectorId(e.target.value)}>
                {CONNECTORS.map((item) => <option key={item.id} value={item.id}>{item.short} · {item.name}</option>)}
              </select>
            </label>
            <button type="button" className="btn primary" onClick={() => window.print()}>Print this pinout</button>
            <h3>{connector?.name}</h3>
            <p>{connector?.location}</p>
            {(connector?.pins ?? []).map((pin) => <p key={pin.pin}>{pin.pin}: {pin.color} · {pin.function}</p>)}
          </section>
        ) : null}

        {tab === "share" ? (
          <section className="tool-block">
            <button type="button" className="btn" onClick={() => shareText(readingToCsv(readings))}>Share readings CSV</button>
            <button type="button" className="btn" onClick={() => shareText(connector ? `${connector.name}\n${connector.pins.map((pin) => `${pin.pin} ${pin.color} ${pin.function}`).join("\n")}` : "")}>Share current connector</button>
            <p className="muted">{typeof navigator.share === "function" ? "Uses the phone share sheet." : "Share sheet is not available, so text is copied when the browser allows it."}</p>
          </section>
        ) : null}

        {tab === "meter" ? (
          <section className="tool-block">
            <p>{meterNote}</p>
            <button
              type="button"
              className="btn"
              disabled={!bluetoothOk}
              onClick={() => {
                const bluetooth = (navigator as Navigator & { bluetooth?: { requestDevice: (options: { acceptAllDevices: boolean }) => Promise<{ name?: string }> } }).bluetooth;
                if (!bluetooth) return;
                void bluetooth.requestDevice({ acceptAllDevices: true }).then((device) => {
                  setMeterNote(`Paired ${device.name || "unnamed meter"}. Live value decoding is not verified in this app's data.`);
                }).catch((error: unknown) => {
                  setMeterNote(error instanceof Error ? error.message : "Bluetooth pairing failed.");
                });
              }}
            >
              Pair Bluetooth meter
            </button>
          </section>
        ) : null}

        {tab === "vehicle" ? (
          <section className="tool-block">
            <p className="muted">Verified wiring data is only for the 1994 Ranger 4.0L. Another vehicle can be named for notes and logs; its pinouts are not in this app.</p>
            <label className="field"><span>Active vehicle</span>
              <select value={loadActiveVehicle()} onChange={(e) => saveActiveVehicle(e.target.value)}>
                {vehicles.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
              </select>
            </label>
            <label className="field"><span>Add vehicle name</span><input value={vehicleName} onChange={(e) => setVehicleName(e.target.value)} /></label>
            <button
              type="button"
              className="btn"
              onClick={() => {
                if (!vehicleName.trim()) return;
                const next = [...vehicles, { id: crypto.randomUUID(), name: vehicleName.trim(), notes: "No verified pinout data for this vehicle." }];
                setVehicles(next);
                saveVehicles(next);
                setVehicleName("");
              }}
            >
              Add vehicle
            </button>
          </section>
        ) : null}

        {tab === "data" ? (
          <section className="tool-block">
            <h3>C105 bulkhead</h3>
            {C105_PINS.map((row) => <p key={row[0]}>{row[0]}: {row[1]}</p>)}
            {CAB_PINOUTS.map((table) => (
              <div key={table.id}>
                <h3>{table.title}</h3>
                {table.rows.map((row) => <p key={row.join("-")}>{row.join(" · ")}</p>)}
              </div>
            ))}
            {BODY_PINOUTS.map((row) => <p key={row.title}><strong>{row.title}.</strong> {row.detail}</p>)}
            {DRIVELINE_ROWS.map((row) => <p key={row.title}><strong>{row.title}.</strong> {row.detail} · {row.source}</p>)}
            <h3>Radio colors, secondary</h3>
            {RADIO_SECONDARY.map((row) => <p key={row[0]}>{row.join(" · ")}</p>)}
            <h3>Conflicts</h3>
            {CONFLICT_ROWS.map((row) => <p key={row.title}><strong>{row.title}.</strong> {row.detail}</p>)}
            <h3>Gaps</h3>
            {GAP_ROWS.map((row) => <p key={row}>{row}</p>)}
            <h3>Anecdotal</h3>
            {ANECDOTAL_ROWS.map((row) => <p key={row.title}><strong>{row.title}.</strong> {row.detail} · {row.source}</p>)}
          </section>
        ) : null}

        <p className="muted">{speechOk ? "Voice input is available on the reading form." : "Speech recognition is not available in this browser."}</p>
      </div>
    </div>
  );
}
