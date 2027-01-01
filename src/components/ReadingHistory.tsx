import { formatReadingValue, type MeterReading } from "../lib/readings";
import { verdictForReading } from "../lib/spec-verdict";

type Props = {
  readings: MeterReading[];
  onEdit: (reading: MeterReading) => void;
  onDelete: (reading: MeterReading) => void;
};

export function ReadingHistory({ readings, onEdit, onDelete }: Props) {
  if (readings.length === 0) {
    return <p className="muted">No readings logged for this item yet.</p>;
  }

  return (
    <div className="reading-list">
      {readings.map((reading) => {
        const verdict = verdictForReading(reading);
        return (
          <article key={reading.client_id} className="reading-card">
            <div className="reading-card-head">
              <strong>{formatReadingValue(reading)}</strong>
              <span className="muted">{new Date(reading.measured_at).toLocaleString()}</span>
            </div>
            <p>
              {reading.measurement.replaceAll("_", " ")} · {reading.key_state.replaceAll("_", " ")}
              {reading.pin ? ` · pin ${reading.pin}` : ""}
              {reading.circuit ? ` · ${reading.circuit}` : ""}
            </p>
            <p className="muted">
              {reading.probe_from || "Probe from not noted"} → {reading.probe_to || "Probe to not noted"}
            </p>
            {reading.note ? <p>{reading.note}</p> : null}
            {verdict ? <p className="spec-note">{verdict.verdict === "in" ? "In range" : verdict.verdict === "out" ? "Out of range" : "Spec"}: {verdict.spec}. {verdict.detail}</p> : null}
            {reading.pending ? <p className="muted">Saved on this phone, waiting to sync.</p> : null}
            <div className="chip-row">
              <button type="button" className="btn" onClick={() => onEdit(reading)}>
                Edit
              </button>
              <button type="button" className="btn" onClick={() => onDelete(reading)}>
                Delete
              </button>
            </div>
          </article>
        );
      })}
    </div>
  );
}
