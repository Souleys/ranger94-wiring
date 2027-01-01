import assert from "node:assert/strict";
import { mergeAfterUpload, shouldKeepLocalPending } from "../src/lib/sync-merge.ts";

const uploaded = {
  client_id: "a",
  pending: true,
  deleted: false,
  updated_at: "2027-01-01T00:00:00.000Z",
};
const remote = {
  client_id: "a",
  pending: false,
  deleted: false,
  updated_at: "2027-01-01T00:00:01.000Z",
};

assert.equal(shouldKeepLocalPending(uploaded, remote.updated_at), false);
const merged = mergeAfterUpload([uploaded], [remote]);
assert.equal(merged.length, 1);
assert.equal(merged[0].pending, false);

const newerLocal = { ...uploaded, updated_at: "2027-01-01T00:00:02.000Z" };
assert.equal(shouldKeepLocalPending(newerLocal, remote.updated_at), true);
assert.equal(mergeAfterUpload([newerLocal], [remote])[0].pending, true);

const otherDevice = {
  client_id: "b",
  pending: false,
  deleted: false,
  updated_at: "2027-01-01T00:00:03.000Z",
};
assert.equal(mergeAfterUpload([], [otherDevice]).length, 1);

console.log("sync merge tests passed");
