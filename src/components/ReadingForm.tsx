import { useState } from "react";
import {
  KEY_STATES,
  MEASUREMENTS,
  defaultUnit,
  type KeyState,
  type Measurement,
  type MeterReading,
  type ReadingDraft,
  type TargetType,
} from "../lib/readings";

export type ReadingPrefill = {
  target_type: TargetType;
  target_id: string;
  label: string;
  pin?: string | null;
  circuit?: string | null;
  measurement?: Measurement;
  key_state?: KeyState;
  probe_from?: string | null;
  probe_to?: string | null;
};

type Props = {
  prefill: ReadingPrefill;
  existing?: MeterReading | null;
  onCancel: () => void;
  onSave: (draft: ReadingDraft) => Promise<void>;
};

function localInputValue(iso?: string): string {
  const date = iso ? new Date(iso) : new Date();
  const pad = (value: number) => String(value).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

const MEASUREMENT_LABEL: Record<Measurement, string> = {
  dc_volts: "DC volts",
  ac_volts: "AC volts",
  ohms: "Ohms",
  continuity: "Continuity",
  amps: "Amps",
  voltage_drop: "Voltage drop",
  other: "Other",
};

const KEY_LABEL: Record<KeyState, string> = {
  off: "Key off",
  accessory: "Accessory",
  run: "Key on / run",
  crank: "Cranking",
  engine_running: "Engine running",
  battery_disconnected: "Battery disconnected",
  unknown: "Unknown",
};

export function ReadingForm({ prefill, existing, onCancel, onSave }: Props) {
  const [measurement, setMeasurement] = useState<Measurement>(existing?.measurement ?? prefill.measurement ?? "dc_volts");
  const [value, setValue] = useState(existing?.value?.toString() ?? "");
  const [unit, setUnit] = useState(existing?.unit ?? defaultUnit(existing?.measurement ?? prefill.measurement ?? "dc_volts"));
  const [continuity, setContinuity] = useState<boolean>(existing?.continuity ?? true);
  const [keyState, setKeyState] = useState<KeyState>(existing?.key_state ?? prefill.key_state ?? "unknown");
  const [probeFrom, setProbeFrom] = useState(existing?.probe_from ?? prefill.probe_from ?? "");
  const [probeTo, setProbeTo] = useState(existing?.probe_to ?? prefill.probe_to ?? "");
  const [note, setNote] = useState(existing?.note ?? "");
  const [when, setWhen] = useState(localInputValue(existing?.measured_at));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit() {
    setBusy(true);
    setError(null);
    try {
      const numeric = value.trim() === "" ? null : Number(value);
      if (measurement !== "continuity" && numeric !== null && Number.isNaN(numeric)) {
        throw new Error("Enter a numeric meter value.");
      }
      await onSave({
        client_id: existing?.client_id,
        target_type: prefill.target_type,
        target_id: prefill.target_id,
        pin: prefill.pin ?? existing?.pin ?? null,
        circuit: prefill.circuit ?? existing?.circuit ?? null,
        measurement,
        value: numeric,
        unit,
        continuity,
        key_state: keyState,
        probe_from: probeFrom,
        probe_to: probeTo,
        note,
        measured_at: new Date(when).toISOString(),
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save the reading.");
      setBusy(false);
    }
  }

  return (
    <div className="reading-sheet" role="dialog" aria-modal="true" aria-label="Log reading">
      <header className="chat-head">
        <div>
          <strong>{existing ? "Edit reading" : "Log reading"}</strong>
          <div className="muted">{prefill.label}</div>
        </div>
        <button type="button" className="btn quiet" onClick={onCancel}>
          Close
        </button>
      </header>
      <div className="reading-form">
        <label className="field">
          <span>Measurement</span>
          <select
            value={measurement}
            onChange={(event) => {
              const next = event.target.value as Measurement;
              setMeasurement(next);
              if (!existing) setUnit(defaultUnit(next));
            }}
          >
            {MEASUREMENTS.map((item) => (
              <option key={item} value={item}>
                {MEASUREMENT_LABEL[item]}
              </option>
            ))}
          </select>
        </label>

        {measurement === "continuity" ? (
          <div className="seg">
            <button type="button" className={continuity ? "seg-btn active" : "seg-btn"} onClick={() => setContinuity(true)}>
              Pass
            </button>
            <button type="button" className={!continuity ? "seg-btn active" : "seg-btn"} onClick={() => setContinuity(false)}>
              Fail
            </button>
          </div>
        ) : (
          <div className="reading-value-row">
            <label className="field">
              <span>Value</span>
              <input inputMode="decimal" value={value} onChange={(event) => setValue(event.target.value)} placeholder="0.00" />
            </label>
            <label className="field">
              <span>Unit</span>
              <input value={unit} onChange={(event) => setUnit(event.target.value)} />
            </label>
          </div>
        )}

        <label className="field">
          <span>Key / engine state</span>
          <select value={keyState} onChange={(event) => setKeyState(event.target.value as KeyState)}>
            {KEY_STATES.map((item) => (
              <option key={item} value={item}>
                {KEY_LABEL[item]}
              </option>
            ))}
          </select>
        </label>

        <label className="field">
          <span>Probe from</span>
          <input value={probeFrom} onChange={(event) => setProbeFrom(event.target.value)} />
        </label>
        <label className="field">
          <span>Probe to</span>
          <input value={probeTo} onChange={(event) => setProbeTo(event.target.value)} />
        </label>
        <label className="field">
          <span>Note</span>
          <textarea value={note} onChange={(event) => setNote(event.target.value)} rows={3} />
        </label>
        <label className="field">
          <span>Time</span>
          <input type="datetime-local" value={when} onChange={(event) => setWhen(event.target.value)} />
        </label>
        {error ? <p className="banner">{error}</p> : null}
        <button type="button" className="btn primary" disabled={busy} onClick={() => void submit()}>
          Save reading
        </button>
      </div>
    </div>
  );
}
