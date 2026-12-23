import test from "node:test";
import assert from "node:assert/strict";
import { details } from "../frontend/details.ts";
import { suggest } from "../frontend/local.ts";
test("cache details deduplicate, omit hidden locks and tolerate missing fields", async () => {
  const x = { strID: "a", strName: "Example", bAchieved: true, rtUnlocked: 1 };
  const c = {
    GetCachedDataForApp: async (_, k) =>
      k === "descriptions"
        ? { strSnippet: "text" }
        : {
            vecHighlight: [x],
            vecAchievedHidden: [x],
            vecUnachieved: [{ strID: "b", strName: "secret", bHidden: true }],
            nTotal: 3,
          },
  };
  const d = await details(c, 1);
  assert.equal(d.items.length, 1);
  assert.equal(d.items[0].done, true);
  assert.equal(d.text, "text");
  assert.equal((await details(null, 1)).items.length, 0);
});
test("duration and tag filters exclude unknowns and match case insensitively", () => {
  const game = {
    visible: true,
    game: true,
    name: "fixture",
    subscribed: true,
    tags: ["RPG"],
    minutes: 0,
  };
  const data = {
    rows: [
      { ...game, id: 1, hours: 4 },
      { ...game, id: 2 },
      { ...game, id: 3, hours: 5 },
      { ...game, id: 4, tags: [], hours: 2 },
    ],
  };
  assert.deepEqual(
    suggest(data, 1, false, 0, 100, "rpg", 4).map((x) => x.a.id),
    [1],
  );
});
test("recent play boosts matching candidates without self affinity", () => {
  const game = {
    visible: true,
    game: true,
    name: "fixture",
    subscribed: true,
    tags: ["RPG"],
    minutes: 240,
    last: 123,
  };
  const rows = [
    { ...game, id: 1 },
    { ...game, id: 2, minutes: 0, last: 0 },
  ];
  const score = () =>
    suggest({ rows }, 0, false, 0, 124000).find((x) => x.a.id === 2).score;
  const before = score();
  rows[0].tags = [];
  assert.ok(score() < before);
});
