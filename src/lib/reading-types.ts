export const TARGET_TYPES = [
  "connector",
  "pin",
  "circuit",
  "harness",
  "component",
  "ground",
  "fuse",
  "other",
] as const;

export const MEASUREMENTS = [
  "dc_volts",
  "ac_volts",
  "ohms",
  "continuity",
  "amps",
  "voltage_drop",
  "other",
] as const;

export const KEY_STATES = [
  "off",
  "accessory",
  "run",
  "crank",
  "engine_running",
  "battery_disconnected",
  "unknown",
] as const;

export type TargetType = (typeof TARGET_TYPES)[number];
export type Measurement = (typeof MEASUREMENTS)[number];
export type KeyState = (typeof KEY_STATES)[number];
