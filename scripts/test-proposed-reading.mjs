import assert from "node:assert/strict";
import { normalizeProposal, parseReadingUtterance, resolveReadingTarget } from "../src/lib/proposed-reading.ts";
import { verdictForReading } from "../src/lib/spec-verdict.ts";

const edis = resolveReadingTarget({ point: "EDIS pin 8", target_id: "EDIS pin 8", pin: null });
assert.equal("question" in edis, false);
if (!("question" in edis)) {
  assert.equal(edis.target_id, "edis:8");
  assert.equal(edis.pin, "8");
  assert.equal(edis.circuit, "361");
}

const ground = resolveReadingTarget({ point: "ground G101", target_id: "G101", pin: null });
assert.equal("question" in ground, false);
if (!("question" in ground)) {
  assert.equal(ground.target_id, "g101");
  assert.equal(ground.target_type, "ground");
}

const missing = resolveReadingTarget({ point: "pin 8", target_id: "pin 8", pin: "8" });
assert.equal("question" in missing, true);

const saved = parseReadingUtterance("save 12.4 volts at EDIS pin 8");
assert.equal(saved?.ok, true);
if (saved?.ok) {
  assert.equal(saved.reading.value, 12.4);
  assert.equal(saved.reading.target_id, "edis:8");
  assert.equal(saved.reading.measurement, "dc_volts");
}

const vague = parseReadingUtterance("save 12.4 volts");
assert.equal(vague?.ok, false);

const ohms = parseReadingUtterance("log 0.3 ohms ground G101");
assert.equal(ohms?.ok, true);
if (ohms?.ok) assert.equal(ohms.reading.target_id, "g101");

const ckp = normalizeProposal({
  point: "CKP",
  target_type: "component",
  target_id: "ckp",
  pin: null,
  circuit: null,
  measurement: "ac_volts",
  value: 0.5,
  unit: "V AC",
  key_state: "crank",
  probe_from: "CKP",
  probe_to: null,
  note: null,
});
assert.equal(ckp.ok, true);
if (ckp.ok) {
  const verdict = verdictForReading({
    client_id: "t",
    id: null,
    target_type: ckp.reading.target_type,
    target_id: ckp.reading.target_id,
    pin: null,
    circuit: null,
    measurement: "ac_volts",
    value: 0.5,
    unit: "V AC",
    continuity: null,
    key_state: "crank",
    probe_from: "CKP",
    probe_to: null,
    note: null,
    measured_at: "2027-01-01T00:00:00.000Z",
    updated_at: "2027-01-01T00:00:00.000Z",
    deleted: false,
    pending: false,
  });
  assert.equal(verdict?.verdict, "in");
}

console.log("proposed reading checks passed");
