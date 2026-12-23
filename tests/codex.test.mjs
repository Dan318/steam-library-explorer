import { query } from "../frontend/codex.ts";
import { test } from "node:test";
import assert from "node:assert/strict";
test("empty submissions never invoke backend", async () => {
  let count = 0;
  await assert.rejects(
    query("   ", () => {}, { askCodex: () => count++ }),
    /size/,
  );
  assert.equal(count, 0);
});
test("one submission, incremental updates, no retries", async () => {
  const sent = [],
    seen = [],
    responses = [
      { status: "partial", answer: "Prima" },
      JSON.stringify({ status: "done", answer: "Prima e seconda" }),
    ];
  await query("esempio", (x) => seen.push(x), {
    askCodex: async (q) => {
      sent.push(q);
      return "ok";
    },
    readCodex: async () => responses.shift(),
  });
  assert.deepEqual(sent, ["esempio"]);
  assert.deepEqual(seen, ["Prima", "Prima e seconda"]);
});
test("authentication mismatch stops without fallback", async () => {
  let reset = false;
  await assert.rejects(
    query("test", () => assert.fail(), {
      askCodex: async () => "ok",
      readCodex: async () => ({ error: "login" }),
      resetCodex: async () => {
        reset = true;
      },
    }),
    /login/,
  );
  assert.equal(reset, true);
});
