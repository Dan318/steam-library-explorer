const clean = (v: unknown) => (typeof v === "string" ? v.trim() : "");
export async function details(cache: any, id: number) {
  async function read(key: string, version: number) {
    try {
      return await cache.GetCachedDataForApp(id, key, version);
    } catch {
      return null;
    }
  }
  const d = await read("descriptions", 1),
    a = await read("achievements", 2);
  const items = new Map<
    string,
    { name: string; description: string; done: boolean; date: number }
  >();
  for (const list of [
    a?.vecHighlight,
    a?.vecUnachieved,
    a?.vecAchievedHidden,
  ]) {
    if (!Array.isArray(list)) continue;
    for (const x of list) {
      if (!clean(x?.strID) || !clean(x.strName) || (!x.bAchieved && x.bHidden))
        continue;
      items.set(x.strID, {
        name: clean(x.strName),
        description: clean(x.strDescription),
        done: !!x.bAchieved,
        date: Number(x.rtUnlocked) || 0,
      });
    }
  }
  return {
    text:
      clean(d?.strSnippet) ||
      clean(d?.strFullDescription)
        .replace(/<[^>]*>/g, " ")
        .slice(0, 1200),
    items: [...items.values()],
    total: Number(a?.nTotal) || 0,
  };
}
