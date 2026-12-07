import test from "node:test";
import assert from "node:assert/strict";
import { createSubmissionMemory } from "../src/lib/submission";
test("unchanged retries retain the complete original payload, timestamp, and idempotency key", () => {
  const memory = createSubmissionMemory<{
    key: number;
    capturedAt: string;
    email: string;
  }>();
  let sequence = 0;
  const build = () => ({
    key: ++sequence,
    capturedAt: `time-${sequence}`,
    email: "one@example.com",
  });
  const first = memory.get("same-contact", build);
  assert.strictEqual(memory.get("same-contact", build), first);
  assert.equal(sequence, 1);
});
test("email edits and newly parsed contact details replace the submission snapshot", () => {
  const memory = createSubmissionMemory<{ key: number }>();
  let sequence = 0;
  const build = () => ({ key: ++sequence });
  assert.equal(
    memory.get("Michael|+15875550142|one@example.com", build).key,
    1,
  );
  assert.equal(
    memory.get("Michael|+15875550142|two@example.com", build).key,
    2,
  );
  assert.equal(memory.get("Taylor|+14035550123|two@example.com", build).key, 3);
  memory.clear();
  assert.equal(memory.get("Taylor|+14035550123|two@example.com", build).key, 4);
});
