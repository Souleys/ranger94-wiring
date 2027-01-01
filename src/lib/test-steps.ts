import { z } from "zod";
import { KEY_STATES, MEASUREMENTS, TARGET_TYPES } from "./reading-types";

export const testStepSchema = z.object({
  title: z.string(),
  why: z.string(),
  meter_setting: z.string(),
  measurement: z.enum(MEASUREMENTS),
  probe_from: z.string(),
  probe_to: z.string(),
  probe_method: z.string(),
  key_state: z.enum(KEY_STATES),
  expected: z.string(),
  expected_source: z.enum(["verified", "general_guidance"]),
  pass_means: z.string(),
  fail_means: z.string(),
  next_step: z.string(),
  safety: z.string(),
  log: z.object({
    target_type: z.enum(TARGET_TYPES),
    target_id: z.string(),
    pin: z.string().nullable(),
    circuit: z.string().nullable(),
    measurement: z.enum(MEASUREMENTS),
    key_state: z.enum(KEY_STATES),
    probe_from: z.string(),
    probe_to: z.string(),
  }),
});

export const testPlanSchema = z.object({
  item: z.string(),
  summary: z.string(),
  steps: z.array(testStepSchema).min(1).max(8),
});

export type TestStep = z.infer<typeof testStepSchema>;
export type TestPlan = z.infer<typeof testPlanSchema>;
