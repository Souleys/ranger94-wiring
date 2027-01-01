import type { MeterReading } from "./readings";
import { verifiedSpecFor } from "./specs";

export type SpecVerdict = {
  spec: string;
  verdict: "in" | "out" | "unknown";
  detail: string;
};

function numbers(text: string): number[] {
  return [...text.matchAll(/-?\d+(?:\.\d+)?/g)].map((match) => Number(match[0]));
}

export function verdictForReading(reading: MeterReading): SpecVerdict | null {
  const spec = verifiedSpecFor(reading);
  if (!spec) return null;
  if (reading.measurement === "continuity" || reading.value === null) {
    return { spec, verdict: "unknown", detail: "No numeric comparison for this reading." };
  }

  const ranges = [...spec.matchAll(/(\d+(?:\.\d+)?)\s*[-–]\s*(\d+(?:\.\d+)?)/g)];
  if (ranges.length === 0) {
    const listed = numbers(spec);
    if (listed.length === 1 && Math.abs(listed[0] - reading.value) < 0.05) {
      return { spec, verdict: "in", detail: "Matches the single verified value." };
    }
    return { spec, verdict: "unknown", detail: "Spec is shown, but no numeric range could be compared." };
  }

  const value = reading.value;
  const inRange = ranges.some((match) => {
    const low = Number(match[1]);
    const high = Number(match[2]);
    return value >= Math.min(low, high) && value <= Math.max(low, high);
  });
  return {
    spec,
    verdict: inRange ? "in" : "out",
    detail: inRange ? "In the verified range." : "Outside the verified range.",
  };
}
