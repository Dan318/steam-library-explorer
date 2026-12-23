type App = {
  local_cache_version?: number;
  GetStoreTags?(): Set<number>;
  appid: number;
  display_name: string;
  canonicalAppType: number;
  app_type: number;
  installed: boolean;
  minutes_playtime_forever?: number;
  rt_last_time_played?: number;
  BIsOwned(): boolean;
  BIsOwnedByAnotherUser(): boolean;
};
type Collection = { id: string; allApps: App[]; visibleApps: App[] };
type Client = {
  __libraryExplorerWishlist?: () => number[] | null;
  appStore: {
    GetCachedVerticalCapsuleURL?(a: App): string[];
    allApps: App[];
    m_mapStoreTagLocalization?: Record<number, string>;
  };
  collectionStore: {
    GetCollectionForAppType(t: number): Collection;
    BIsVisible(a: App): boolean;
    BIncludeInFamilyGroupCollection(a: App): boolean;
    sharedLibrariesCollections: Collection[];
  };
  appAchievementProgressCache?: {
    m_achievementProgress?: {
      mapCache: Map<
        number,
        { percentage: number; unlocked: number; total: number }
      >;
    };
  };
};
const ids = (a: App[]) => new Set(a.map((x) => x.appid));
const same = (a: Set<number>, b: Set<number>) =>
  a.size === b.size && Array.from(a).every((id) => b.has(id));
export function scan(w: Client, hours: Record<number, number> = {}) {
  const c = w.collectionStore,
    games = c.GetCollectionForAppType(1);
  const apps = w.appStore.allApps;
  const titles = new Map(apps.map((a) => [a.appid, a.display_name] as const));
  const all = apps.filter((a) => a.canonicalAppType === 1);
  if (!all.length) throw Error("waiting");
  const family = c.sharedLibrariesCollections.find(
    (x) => x.id === "shared-familygroup",
  );
  const catalog = ids(all),
    visible = ids(games.visibleApps);
  const shared = ids(family?.allApps.filter((a) => catalog.has(a.appid)) ?? []);
  const check = ids(all.filter((a) => c.BIncludeInFamilyGroupCollection(a)));
  const cache = w.appAchievementProgressCache?.m_achievementProgress?.mapCache;
  const genreIds = new Set([19, 21, 597, 492, 128, 699, 122, 599, 701, 9]);
  const labels = w.appStore.m_mapStoreTagLocalization ?? {};
  const rows = Array.from(
    new Map(all.map((a) => [a.appid, a] as const)).values(),
  )
    .map((a) => {
      const other = a.BIsOwnedByAnotherUser(),
        fam = shared.has(a.appid) && other;
      let cover = "";
      try {
        if ((a.local_cache_version ?? 0) & 1) {
          const url = w.appStore.GetCachedVerticalCapsuleURL?.(a)?.[0];
          if (
            url?.startsWith("/assets/" + a.appid + "/") &&
            !url.includes("..") &&
            !url.includes("\\")
          )
            cover = url;
        }
      } catch {}
      let tags: string[] = [],
        genres: string[] = [];
      try {
        for (const t of a.GetStoreTags?.() ?? []) {
          const label = labels[t];
          if (typeof label === "string" && label) {
            tags.push(label);
            if (genreIds.has(t)) genres.push(label);
          }
        }
      } catch {}
      return {
        cover,
        tags,
        genres,
        hours: hours[a.appid],
        id: a.appid,
        game: a.app_type === 1,
        subscribed: a.BIsOwned(),
        name: a.display_name,
        visible: visible.has(a.appid),
        kind: fam
          ? "Famiglia"
          : other
            ? "Altra condivisione"
            : a.BIsOwned()
              ? "Personale"
              : "Altro",
        installed: a.installed,
        minutes: a.minutes_playtime_forever,
        last: a.rt_last_time_played ?? 0,
        progress: cache?.get(a.appid),
      };
    })
    .sort((a, b) => b.last - a.last);
  let wishlist: number[] | null = null;
  try {
    const values = w.__libraryExplorerWishlist?.();
    if (Array.isArray(values)) wishlist = Array.from(new Set(values));
  } catch {}
  const status = [
    wishlist?.length ? "wishlist-ok" : "wishlist-unavailable",
    same(catalog, ids(games.allApps)) && catalog.size === all.length
      ? "catalog-ok"
      : "catalog-diff",
    same(visible, ids(all.filter((a) => c.BIsVisible(a)))) && visible.size > 0
      ? "visible-ok"
      : "visible-diff",
    family &&
    same(shared, check) &&
    rows.some((a) => a.kind === "Famiglia" && a.visible)
      ? "family-ok"
      : family
        ? "family-diff"
        : "family-unavailable",
    rows.some((a) => a.minutes != null && a.minutes > 0 && a.last > 0)
      ? "history-ok"
      : "history-unavailable",
    rows.some((a) => a.installed) ? "installed-ok" : "installed-unavailable",
    rows.some((a) => a.progress?.total && Number.isFinite(a.progress.unlocked))
      ? "cache-ok"
      : "cache-unavailable",
  ].join(" ");
  return {
    accountId: (w as any).friendStore?.currentUserSteamID?.GetAccountID?.(),
    rows,
    status,
    wishes: wishlist,
    wishlist: wishlist?.map((id) => titles.get(id) ?? "AppID " + id),
  };
}
