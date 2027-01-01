import { useMemo, useState } from "react";
import { MEASUREMENTS, TARGET_TYPES, formatReadingValue, readingToCsv, type MeterReading } from "../lib/readings";
import { verdictForReading } from "../lib/spec-verdict";

type Props = {
  readings: MeterReading[];
  onEdit: (reading: MeterReading) => void;
  onDelete: (reading: MeterReading) => void;
};

export function AllReadings({ readings, onEdit, onDelete }: Props) {
  const [targetType, setTargetType] = useState("all");
  const [measurement, setMeasurement] = useState("all");
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return readings.filter((reading) => {
      if (targetType !== "all" && reading.target_type !== targetType) return false;
      if (measurement !== "all" && reading.measurement !== measurement) return false;
      if (!q) return true;
      return [reading.target_id, reading.pin, reading.circuit, reading.note, reading.probe_from, reading.probe_to]
        .filter(Boolean)
        .join(" ")
        .toLowerCase()
        .includes(q);
    });
  }, [readings, targetType, measurement, query]);

  function exportCsv() {
    const blob = new Blob([readingToCsv(filtered)], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "ranger-meter-readings.csv";
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="all-readings">
      <div className="reading-filters">
        <label className="field">
          <span>Item type</span>
          <select value={targetType} onChange={(event) => setTargetType(event.target.value)}>
            <option value="all">All types</option>
            {TARGET_TYPES.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </label>
        <label className="field">
          <span>Measurement</span>
          <select value={measurement} onChange={(event) => setMeasurement(event.target.value)}>
            <option value="all">All measurements</option>
            {MEASUREMENTS.map((item) => (
              <option key={item} value={item}>
                {item.replaceAll("_", " ")}
              </option>
            ))}
          </select>
        </label>
        <label className="field">
          <span>Filter</span>
          <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Pin, circuit, note" />
        </label>
      </div>
      <button type="button" className="btn" onClick={exportCsv} disabled={filtered.length === 0}>
        Export CSV
      </button>
      {filtered.length === 0 ? <p className="muted">No readings match these filters.</p> : null}
      <div className="reading-list">
        {filtered.map((reading) => {
          const verdict = verdictForReading(reading);
          return (
            <article key={reading.client_id} className="reading-card">
              <div className="reading-card-head">
                <strong>
                  {reading.target_type} · {reading.target_id}
                </strong>
                <span>{formatReadingValue(reading)}</span>
              </div>
              <p className="muted">{new Date(reading.measured_at).toLocaleString()}</p>
              {verdict ? <p className="spec-note">{verdict.verdict === "in" ? "In range" : verdict.verdict === "out" ? "Out of range" : "Spec"}: {verdict.spec}. {verdict.detail}</p> : null}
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
    </div>
  );
}
