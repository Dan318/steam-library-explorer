import { test } from "node:test";
import assert from "node:assert/strict";
import { scan } from "../frontend/scan.ts";
function fixture() {
  const game = (id, shared = false) => ({
    appid: id,
    canonicalAppType: 1,
    display_name: "Test" + id,
    installed: true,
    minutes_playtime_forever: 42,
    rt_last_time_played: 100,
    BIsOwned: () => true,
    BIsOwnedByAnotherUser: () => shared,
  });
  const a = game(1),
    b = game(2, true),
    c = game(3, true),
    d = { ...game(4), canonicalAppType: 2 };
  return {
    appStore: { allApps: [a, b, c, d] },
    collectionStore: {
      GetCollectionForAppType: () => ({
        allApps: [a, b, c],
        visibleApps: [a, b],
      }),
      BIsVisible: (x) => x !== c,
      BIncludeInFamilyGroupCollection: (x) => x === b,
      sharedLibrariesCollections: [{ id: "shared-familygroup", allApps: [b] }],
    },
    __libraryExplorerWishlist: () => [2, 5, 5],
    appAchievementProgressCache: {
      m_achievementProgress: {
        mapCache: new Map([[2, { total: 5, unlocked: 3 }]]),
      },
    },
  };
}
test("separates licences and games, includes hidden rows and deduplicates wishlist", () => {
  const a = scan(fixture());
  assert.deepEqual(
    a.rows.map((x) => x.kind),
    ["Personale", "Famiglia", "Altra condivisione"],
  );
  assert.equal(a.rows[2].visible, false);
  assert.equal(a.rows[1].progress.unlocked, 3);
  assert.deepEqual(a.wishlist, ["Test2", "AppID 5"]);
  assert.match(a.status, /family-ok/);
});
test("missing caches do not masquerade as zero", () => {
  const f = fixture();
  delete f.appAchievementProgressCache;
  delete f.__libraryExplorerWishlist;
  f.collectionStore.sharedLibrariesCollections = [];
  const a = scan(f);
  assert.match(a.status, /family-unavailable/);
  assert.match(a.status, /cache-unavailable/);
  assert.equal(a.wishlist, undefined);
});
test("detects mismatch even at equal cardinality", () => {
  let f = fixture();
  f.collectionStore.sharedLibrariesCollections[0].allApps = [
    f.appStore.allApps[2],
  ];
  assert.match(scan(f).status, /family-diff/);
});
import { record, suggest } from "../frontend/local.ts";
test("family wishlist uses ids and excludes hidden items", () => {
  const f = fixture();
  f.appStore.allApps.forEach((a) => (a.app_type = 1));
  const d = scan(f);
  assert.deepEqual(
    suggest(d, 3, false, 0).map((x) => x.a.id),
    [2],
  );
  assert.equal(suggest(d, 2, false, 0).length, 2);
  assert.equal(suggest(d, 1, false, 0).length, 0);
  d.rows[0].minutes = 0;
  d.rows[0].last = 0;
  d.rows[0].installed = false;
  assert.equal(suggest(d, 1, false, 0).length, 1);
  assert.equal(suggest(d, 1, true, 0).length, 0);
});
test("history ignores unknown baselines and counter resets and expires after 60 days", () => {
  const rows = [{ id: 1, game: true, minutes: 120 }];
  let a = record([], rows, 1);
  assert.equal(a.delta, 0);
  rows[0].minutes = 143;
  rows.push({ id: 2, game: true, minutes: 75 });
  a = record(a.points, rows, 2);
  assert.equal(a.delta, 23);
  rows[0].minutes = 1;
  a = record(a.points, rows, 3);
  assert.equal(a.delta, 0);
  assert.equal(a.points.length, 2);
  assert.equal(record(a.points, rows, 61 * 86400000).points.length, 1);
});
test("uses only local Steam artwork for matching cached games", () => {
  const w = fixture();
  w.appStore.allApps[0].local_cache_version = 1;
  w.appStore.GetCachedVerticalCapsuleURL = () => ["/assets/1/cover.jpg?c=1"];
  assert.equal(scan(w).rows[0].cover, "/assets/1/cover.jpg?c=1");
  for (const v of [
    "https://example.org/a",
    "/assets/2/test.jpg",
    "/assets/1/../other",
  ]) {
    w.appStore.GetCachedVerticalCapsuleURL = () => [v];
    assert.ok(scan(w).rows.every((a) => !a.cover));
  }
});
