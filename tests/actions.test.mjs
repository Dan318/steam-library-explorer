import test from "node:test";
import assert from "node:assert/strict";
import { dispatch } from "../frontend/actions.ts";
function fixture(installed) {
  const calls = [];
  return {
    calls,
    appStore: {
      GetAppOverviewByAppID: (appid) => ({ appid, app_type: 1, installed }),
    },
    SteamClient: {
      URL: { ExecuteSteamURL: (url) => calls.push(url) },
      Installs: {
        OpenInstallWizard: (ids, target) => calls.push([ids, target]),
      },
    },
  };
}
test("covers only navigate to the Steam library", async () => {
  const w = fixture(false);
  await dispatch(w, 42, "library");
  assert.deepEqual(w.calls, ["steam://nav/games/details/42"]);
});
test("play and install dispatch separate client actions", async () => {
  const a = fixture(true),
    b = fixture(false);
  await dispatch(a, 42, "play");
  await dispatch(b, 42, "install");
  assert.deepEqual(a.calls, ["steam://rungameid/42"]);
  assert.deepEqual(b.calls, [[[42], "0"]]);
});
test("invalid IDs, missing state and stale buttons cannot start actions", async () => {
  for (const [id, state, action] of [
    [0, true, "play"],
    ["42", false, "library"],
    [42, true, "install"],
    [42, false, "play"],
    [42, undefined, "install"],
  ]) {
    const w = fixture(state);
    await assert.rejects(dispatch(w, id, action));
    assert.deepEqual(w.calls, []);
  }
});
