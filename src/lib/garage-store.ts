export type JobStep = { id: string; text: string; done: boolean };
export type JobRecord = {
  id: string;
  title: string;
  notes: string;
  steps: JobStep[];
  readingIds: string[];
  updated_at: string;
};
export type MaintenanceRecord = {
  id: string;
  date: string;
  title: string;
  parts: string;
  notes: string;
};
export type VehicleRecord = {
  id: string;
  name: string;
  notes: string;
};

const JOBS = "ranger-jobs";
const MAINT = "ranger-maintenance";
const VEHICLES = "ranger-vehicles";
const ACTIVE = "ranger-active-vehicle";
const THEME = "ranger-theme";
const CHAT = "ranger-chat-history";

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function loadJobs(): JobRecord[] {
  return readJson(JOBS, []);
}
export function saveJobs(rows: JobRecord[]) {
  localStorage.setItem(JOBS, JSON.stringify(rows));
}
export function loadMaintenance(): MaintenanceRecord[] {
  return readJson(MAINT, []);
}
export function saveMaintenance(rows: MaintenanceRecord[]) {
  localStorage.setItem(MAINT, JSON.stringify(rows));
}
export function loadVehicles(): VehicleRecord[] {
  const rows = readJson<VehicleRecord[]>(VEHICLES, []);
  if (rows.length > 0) return rows;
  return [{ id: "ranger-1994", name: "1994 Ranger 4.0L", notes: "Verified data in this app is for this truck only." }];
}
export function saveVehicles(rows: VehicleRecord[]) {
  localStorage.setItem(VEHICLES, JSON.stringify(rows));
}
export function loadActiveVehicle(): string {
  return localStorage.getItem(ACTIVE) || "ranger-1994";
}
export function saveActiveVehicle(id: string) {
  localStorage.setItem(ACTIVE, id);
}
export function loadTheme(): "dark" | "night" {
  return localStorage.getItem(THEME) === "night" ? "night" : "dark";
}
export function saveTheme(theme: "dark" | "night") {
  localStorage.setItem(THEME, theme);
}
export function loadChatHistory(): unknown[] {
  return readJson(CHAT, []);
}
export function saveChatHistory(messages: unknown[]) {
  localStorage.setItem(CHAT, JSON.stringify(messages.slice(-40)));
}
export function clearChatHistory() {
  localStorage.removeItem(CHAT);
}
