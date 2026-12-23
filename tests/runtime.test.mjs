import test from "node:test";
import assert from "node:assert/strict";
import bridge from "../resources/bridge.cjs";
const resolve = bridge.resolveCodex;
test("locates a native Codex installation on another drive", () => {
  const exe = "D:\\Tools Folder\\codex.exe";
  assert.deepEqual(
    resolve({ Path: 'relative;"D:\\Tools Folder"' }, (p) => p === exe),
    [exe],
  );
});
test("uses Node for the npm distribution without running a command shell", () => {
  const js = "D:\\Profile\\npm\\node_modules\\@openai\\codex\\bin\\codex.js";
  assert.deepEqual(
    resolve({ APPDATA: "D:\\Profile" }, (p) => p === js),
    [process.execPath, js],
  );
});
test("invalid override and relative lookup fail closed", () => {
  assert.throws(() => resolve({ STEAM_EXPLORER_CODEX: "bad.cmd" }, () => true));
  assert.throws(() => resolve({ PATH: ".;relative" }, () => true));
  assert.throws(() => resolve({ PATH: "D:\\Missing" }, () => false));
});
