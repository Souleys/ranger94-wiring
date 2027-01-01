import {
  KEY_STATES,
  MEASUREMENTS,
  TARGET_TYPES,
  type KeyState,
  type Measurement,
  type TargetType,
} from "./reading-types";
import { isOwnerUser } from "./owner";
import { supabase } from "./supabase";
import { mergeAfterUpload } from "./sync-merge";

export { KEY_STATES, MEASUREMENTS, TARGET_TYPES };
export type { KeyState, Measurement, TargetType };

export type MeterReading = {
  client_id: string;
  id: string | null;
  target_type: TargetType;
  target_id: string;
  pin: string | null;
  circuit: string | null;
  measurement: Measurement;
  value: number | null;
  unit: string | null;
  continuity: boolean | null;
  key_state: KeyState;
  probe_from: string | null;
  probe_to: string | null;
  note: string | null;
  measured_at: string;
  updated_at: string;
  deleted: boolean;
  pending: boolean;
};

export type ReadingDraft = {
  client_id?: string;
  target_type: TargetType;
  target_id: string;
  pin?: string | null;
  circuit?: string | null;
  measurement: Measurement;
  value?: number | null;
  unit?: string | null;
  continuity?: boolean | null;
  key_state: KeyState;
  probe_from?: string | null;
  probe_to?: string | null;
  note?: string | null;
  measured_at?: string;
};

export type SyncStatus = {
  online: boolean;
  signedIn: boolean;
  pending: number;
  state: "local" | "syncing" | "synced" | "error";
  message: string;
};

const DB_NAME = "ranger-meter-readings";
const STORE = "readings";

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE)) {
        db.createObjectStore(STORE, { keyPath: "client_id" });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error("Could not open local readings."));
  });
}

async function withStore<T>(mode: IDBTransactionMode, run: (store: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, mode);
    const request = run(tx.objectStore(STORE));
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error("Local readings failed."));
  });
}

export async function loadLocalReadings(): Promise<MeterReading[]> {
  const rows = await withStore("readonly", (store) => store.getAll());
  return (rows as MeterReading[]).sort((a, b) => b.measured_at.localeCompare(a.measured_at));
}

async function putLocal(reading: MeterReading): Promise<void> {
  await withStore("readwrite", (store) => store.put(reading));
}

async function deleteLocal(clientId: string): Promise<void> {
  await withStore("readwrite", (store) => store.delete(clientId));
}

function blankToNull(value: string | null | undefined): string | null {
  const text = value?.trim() ?? "";
  return text ? text : null;
}

export function defaultUnit(measurement: Measurement): string {
  if (measurement === "dc_volts" || measurement === "voltage_drop") return "V DC";
  if (measurement === "ac_volts") return "V AC";
  if (measurement === "ohms") return "Ω";
  if (measurement === "amps") return "A";
  if (measurement === "continuity") return "pass/fail";
  return "";
}

export async function saveReadingLocal(draft: ReadingDraft): Promise<MeterReading> {
  const now = new Date().toISOString();
  const existing = draft.client_id
    ? ((await withStore("readonly", (store) => store.get(draft.client_id!))) as MeterReading | undefined)
    : undefined;
  const reading: MeterReading = {
    client_id: draft.client_id || crypto.randomUUID(),
    id: existing?.id ?? null,
    target_type: draft.target_type,
    target_id: draft.target_id,
    pin: blankToNull(draft.pin),
    circuit: blankToNull(draft.circuit),
    measurement: draft.measurement,
    value: draft.measurement === "continuity" ? null : draft.value ?? null,
    unit: draft.measurement === "continuity" ? null : blankToNull(draft.unit) ?? defaultUnit(draft.measurement),
    continuity: draft.measurement === "continuity" ? Boolean(draft.continuity) : null,
    key_state: draft.key_state,
    probe_from: blankToNull(draft.probe_from),
    probe_to: blankToNull(draft.probe_to),
    note: blankToNull(draft.note),
    measured_at: draft.measured_at || existing?.measured_at || now,
    updated_at: now,
    deleted: false,
    pending: true,
  };
  await putLocal(reading);
  return reading;
}

export async function markReadingDeleted(clientId: string): Promise<void> {
  const existing = (await withStore("readonly", (store) => store.get(clientId))) as MeterReading | undefined;
  if (!existing) return;
  await putLocal({
    ...existing,
    deleted: true,
    pending: true,
    updated_at: new Date().toISOString(),
  });
}

function fromRemote(row: Record<string, unknown>): MeterReading {
  return {
    client_id: String(row.client_id),
    id: row.id ? String(row.id) : null,
    target_type: row.target_type as TargetType,
    target_id: String(row.target_id ?? ""),
    pin: (row.pin as string | null) ?? null,
    circuit: (row.circuit as string | null) ?? null,
    measurement: row.measurement as Measurement,
    value: row.value === null || row.value === undefined ? null : Number(row.value),
    unit: (row.unit as string | null) ?? null,
    continuity: row.continuity === null || row.continuity === undefined ? null : Boolean(row.continuity),
    key_state: (row.key_state as KeyState) || "unknown",
    probe_from: (row.probe_from as string | null) ?? null,
    probe_to: (row.probe_to as string | null) ?? null,
    note: (row.note as string | null) ?? null,
    measured_at: String(row.measured_at ?? new Date().toISOString()),
    updated_at: String(row.updated_at ?? row.measured_at ?? new Date().toISOString()),
    deleted: false,
    pending: false,
  };
}

function toRemote(reading: MeterReading) {
  return {
    client_id: reading.client_id,
    target_type: reading.target_type,
    target_id: reading.target_id,
    pin: reading.pin,
    circuit: reading.circuit,
    measurement: reading.measurement,
    value: reading.value,
    unit: reading.unit,
    continuity: reading.continuity,
    key_state: reading.key_state,
    probe_from: reading.probe_from,
    probe_to: reading.probe_to,
    note: reading.note,
    measured_at: reading.measured_at,
  };
}

export async function syncReadings(): Promise<{ readings: MeterReading[]; error: string | null }> {
  const local = await loadLocalReadings();
  const { data: sessionData } = await supabase.auth.getSession();
  const session = sessionData.session;
  if (!session || !isOwnerUser(session.user.id)) {
    return { readings: local.filter((row) => !row.deleted), error: null };
  }
  if (typeof navigator !== "undefined" && !navigator.onLine) {
    return { readings: local.filter((row) => !row.deleted), error: null };
  }

  try {
    for (const reading of local.filter((row) => row.pending && row.deleted)) {
      const { error } = await supabase.from("meter_readings").delete().eq("client_id", reading.client_id);
      if (error) throw error;
      await deleteLocal(reading.client_id);
    }

    const pending = (await loadLocalReadings()).filter((row) => row.pending && !row.deleted);
    if (pending.length > 0) {
      const { error } = await supabase.from("meter_readings").upsert(pending.map(toRemote), { onConflict: "client_id" });
      if (error) throw error;
      for (const reading of pending) {
        await putLocal({ ...reading, pending: false });
      }
    }

    const { data, error } = await supabase
      .from("meter_readings")
      .select(
        "id, client_id, target_type, target_id, pin, circuit, measurement, value, unit, continuity, key_state, probe_from, probe_to, note, measured_at, updated_at",
      )
      .order("measured_at", { ascending: false });
    if (error) throw error;

    const remote = (data ?? []).map((row) => fromRemote(row as Record<string, unknown>));
    const stillLocal = await loadLocalReadings();
    const merged = mergeAfterUpload(stillLocal, remote);
    const keep = new Set(merged.map((row) => row.client_id));

    for (const row of stillLocal) {
      if (!keep.has(row.client_id)) await deleteLocal(row.client_id);
    }
    for (const row of merged) {
      await putLocal(row);
    }

    const saved = await loadLocalReadings();
    return { readings: saved.filter((row) => !row.deleted), error: null };
  } catch (error) {
    const message = error instanceof Error ? error.message : "Sync failed.";
    const readings = (await loadLocalReadings()).filter((row) => !row.deleted);
    return { readings, error: message };
  }
}

export function readingsForTarget(
  readings: MeterReading[],
  target: { nodeId?: string | null; connectorId?: string | null; harnessId?: string | null; pin?: string | null },
): MeterReading[] {
  return readings.filter((reading) => {
    if (target.harnessId && reading.target_type === "harness" && reading.target_id === target.harnessId) return true;
    if (target.nodeId && reading.target_id === target.nodeId) return true;
    if (target.connectorId && (reading.target_id === target.connectorId || reading.target_id.startsWith(`${target.connectorId}:`))) {
      return true;
    }
    if (target.pin && reading.pin === target.pin && target.connectorId && reading.target_id.startsWith(`${target.connectorId}:`)) {
      return true;
    }
    return false;
  });
}

export function nodeIdsWithReadings(readings: MeterReading[], nodes: { id: string; connectorId?: string }[]): Set<string> {
  const ids = new Set<string>();
  for (const node of nodes) {
    const hit = readings.some(
      (reading) =>
        reading.target_id === node.id ||
        (node.connectorId ? reading.target_id === node.connectorId || reading.target_id.startsWith(`${node.connectorId}:`) : false),
    );
    if (hit) ids.add(node.id);
  }
  return ids;
}

export function readingToCsv(readings: MeterReading[]): string {
  const header = [
    "measured_at",
    "target_type",
    "target_id",
    "pin",
    "circuit",
    "measurement",
    "value",
    "unit",
    "continuity",
    "key_state",
    "probe_from",
    "probe_to",
    "note",
    "client_id",
  ];
  const escape = (value: string) => `"${value.replaceAll('"', '""')}"`;
  const lines = [header.join(",")];
  for (const reading of readings) {
    lines.push(
      [
        reading.measured_at,
        reading.target_type,
        reading.target_id,
        reading.pin ?? "",
        reading.circuit ?? "",
        reading.measurement,
        reading.value ?? "",
        reading.unit ?? "",
        reading.continuity === null ? "" : reading.continuity ? "pass" : "fail",
        reading.key_state,
        reading.probe_from ?? "",
        reading.probe_to ?? "",
        reading.note ?? "",
        reading.client_id,
      ]
        .map((cell) => escape(String(cell)))
        .join(","),
    );
  }
  return lines.join("\n");
}

export function formatReadingValue(reading: MeterReading): string {
  if (reading.measurement === "continuity") return reading.continuity ? "Pass" : "Fail";
  if (reading.value === null) return "—";
  return `${reading.value}${reading.unit ? ` ${reading.unit}` : ""}`;
}
