import test from "node:test";
import assert from "node:assert/strict";
import { prepare } from "../frontend/prompt.ts";
const opts = { history: true, progress: true, family: true, wishlist: false };
const base = {
  name: "Synthetic",
  game: true,
  visible: true,
  kind: "Personale",
  subscribed: true,
  tags: ["RPG"],
  minutes: 120,
  last: 42,
  progress: { unlocked: 2, total: 8 },
  id: 778899,
};
const data = {
  accountId: 123456789,
  rows: [
    base,
    { ...base, visible: false, name: "Hidden" },
    { ...base, name: "FamilyTest", kind: "Famiglia", subscribed: false },
  ],
  wishlist: ["WishTest", "AppID 991122"],
};
test("no question, no context", () =>
  assert.equal(prepare(data, "  ", opts), ""));
test("exclude identifiers, hidden games and wishlist by default", () => {
  const p = prepare(data, "cosa gioco?", opts);
  assert.doesNotMatch(p, /Hidden|123456789|778899|WishTest/);
  assert.match(p, /FamilyTest/);
  assert.match(p, /2\/8/);
});
test("honor exclusions and opt-in wishlist", () => {
  const p = prepare(data, "test", {
    history: false,
    progress: false,
    family: false,
    wishlist: true,
  });
  assert.doesNotMatch(
    p,
    /FamilyTest|oreGiocate|tagPreferiti|giorniDaUltimaPartita|2\/8|991122/,
  );
  assert.match(p, /WishTest/);
});
test("cap at twelve and prioritize explicit title", () => {
  const p = prepare(
    {
      ...data,
      rows: Array.from({ length: 20 }, (_, i) => ({
        ...base,
        name: "Fixture" + i,
      })),
    },
    "Fixture19",
    opts,
  );
  assert.equal(p.match(/"titolo"/g).length, 12);
  assert.match(p, /"titolo": "Fixture19"/);
});
