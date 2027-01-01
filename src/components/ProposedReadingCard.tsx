import { useMemo, useState } from "react";
import { KEY_STATES, MEASUREMENTS, defaultUnit, type KeyState, type Measurement, type MeterReading, type ReadingDraft } from "../lib/readings";
import { normalizeProposal, proposedReadingSchema, type ProposedReading } from "../lib/proposed-reading";
import { verdictForReading } from "../lib/spec-verdict";

const SAVED_KEY = "ranger-chat-saved-readings";

function loadSaved(): Record<string, string> {
  try {
    return JSON.parse(localStorage.getItem(SAVED_KEY) ?? "{}") as Record<string, string>;
  } catch {
    return {};
  }
}

function markSaved(toolCallId: string, clientId: string) {
  const saved = loadSaved();
  saved[toolCallId] = clientId;
  localStorage.setItem(SAVED_KEY, JSON.stringify(saved));
}

type Props = {
  toolCallId: string;
  proposal: ProposedReading;
  onSave: (draft: ReadingDraft) => Promise<MeterReading | void>;
  onOpenForm: () => void;
};

function asReading(proposal: ProposedReading, value: number | null): MeterReading {
  return {
    client_id: "preview",
    id: null,
    target_type: proposal.target_type,
    target_id: proposal.target_id,
    pin: proposal.pin,
    circuit: proposal.circuit,
    measurement: proposal.measurement,
    value,
    unit: proposal.unit,
    continuity: null,
    key_state: proposal.key_state,
    probe_from: proposal.probe_from,
    probe_to: proposal.probe_to,
    note: proposal.note,
    measured_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    deleted: false,
    pending: false,
  };
}

export function ProposedReadingCard({ toolCallId, proposal, onSave, onOpenForm }: Props) {
  const resolved = normalizeProposal(proposal);
  const initial = resolved.ok ? resolved.reading : proposal;
  const [point, setPoint] = useState(resolved.ok ? resolved.label : proposal.point);
  const [measurement, setMeasurement] = useState<Measurement>(initial.measurement);
  const [value, setValue] = useState(initial.value?.toString() ?? "");
  const [unit, setUnit] = useState(initial.unit ?? defaultUnit(initial.measurement));
  const [keyState, setKeyState] = useState<KeyState>(initial.key_state);
  const [note, setNote] = useState(initial.note ?? "");
  const [saved, setSaved] = useState(() => Boolean(loadSaved()[toolCallId]));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(resolved.ok ? null : resolved.question);

  const numeric = value.trim() === "" ? null : Number(value);
  const edited = normalizeProposal({
    ...proposal,
    point,
    target_id: point,
    pin: null,
    measurement,
    value: numeric !== null && !Number.isNaN(numeric) ? numeric : null,
    unit,
    key_state: keyState,
    note,
  });
  const verdict = useMemo(() => {
    if (!edited.ok) return null;
    return verdictForReading(
      asReading(edited.reading, numeric !== null && !Number.isNaN(numeric) ? numeric : null),
    );
  }, [edited, numeric]);

  async function save() {
    const next = edited;
    if (!next.ok) {
      setError(next.question);
      return;
    }
    if (numeric !== null && Number.isNaN(numeric)) {
      setError("Enter a numeric meter value.");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const reading = await onSave({
        target_type: next.reading.target_type,
        target_id: next.reading.target_id,
        pin: next.reading.pin,
        circuit: next.reading.circuit,
        measurement,
        value: numeric,
        unit,
        key_state: keyState,
        probe_from: next.reading.probe_from,
        probe_to: next.reading.probe_to,
        note,
      });
      markSaved(toolCallId, reading?.client_id ?? toolCallId);
      setSaved(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save the reading.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <article className="reading-card proposed-reading">
      <div className="reading-card-head">
        <strong>Proposed reading</strong>
        {saved ? <span className="spec-note">Saved</span> : null}
      </div>
      <label className="field">
        <span>Test point</span>
        <input value={point} onChange={(event) => setPoint(event.target.value)} disabled={saved} />
      </label>
      <label className="field">
        <span>Measurement</span>
        <select
          value={measurement}
          disabled={saved}
          onChange={(event) => {
            const next = event.target.value as Measurement;
            setMeasurement(next);
            setUnit(defaultUnit(next));
          }}
        >
          {MEASUREMENTS.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>
      </label>
      <div className="reading-value-row">
        <label className="field">
          <span>Value</span>
          <input inputMode="decimal" value={value} disabled={saved} onChange={(event) => setValue(event.target.value)} />
        </label>
        <label className="field">
          <span>Unit</span>
          <input value={unit} disabled={saved} onChange={(event) => setUnit(event.target.value)} />
        </label>
      </div>
      <label className="field">
        <span>Key / engine state</span>
        <select value={keyState} disabled={saved} onChange={(event) => setKeyState(event.target.value as KeyState)}>
          {KEY_STATES.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>
      </label>
      <label className="field">
        <span>Note</span>
        <input value={note} disabled={saved} onChange={(event) => setNote(event.target.value)} />
      </label>
      {verdict ? (
        <p className="spec-note">
          {verdict.verdict === "in" ? "In range" : verdict.verdict === "out" ? "Out of range" : "Spec only"}: {verdict.spec}
        </p>
      ) : (
        <p className="muted">No verified spec matched this point.</p>
      )}
      {error ? <p className="banner">{error}</p> : null}
      {saved ? null : (
        <div className="chip-row">
          <button type="button" className="btn primary" disabled={busy} onClick={() => void save()}>
            Save
          </button>
          <button type="button" className="btn" onClick={onOpenForm}>
            Open reading form
          </button>
        </div>
      )}
    </article>
  );
}

export function proposalFromPart(part: { type: string; state?: string; input?: unknown; output?: unknown }): ProposedReading | null {
  if (part.type !== "tool-propose_reading") return null;
  const candidate = part.state === "output-available" ? part.output : part.input;
  if (candidate && typeof candidate === "object" && "reading" in candidate) {
    const nested = proposedReadingSchema.safeParse((candidate as { reading: unknown }).reading);
    return nested.success ? nested.data : null;
  }
  const parsed = proposedReadingSchema.safeParse(candidate);
  return parsed.success ? parsed.data : null;
}
