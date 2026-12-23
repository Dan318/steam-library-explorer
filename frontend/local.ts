import type { scan } from "./scan";
export type Data = ReturnType<typeof scan>;
type Row = Data["rows"][number];
const day = 86400000;
export function suggest(
  data: Data,
  mode: number,
  installed: boolean,
  seed: number,
  now = Date.now(),
  query = "",
  maxHours = 0,
) {
  const wishes = new Set(data.wishes ?? []);
  const affinity = new Map<string, number>();
  function weight(a: Row) {
    return a.visible && a.game && a.minutes > 0
      ? Math.min(4, Math.sqrt(a.minutes / 60)) *
          (a.last * 1000 > now - 60 * day ? 2 : 1)
      : 0;
  }
  for (const a of data.rows)
    for (const tag of a.tags ?? [])
      affinity.set(tag, (affinity.get(tag) ?? 0) + weight(a));
  const choices = data.rows.flatMap((a) => {
    if (!a.visible || !a.game || !a.name || (installed && !a.installed))
      return [];
    if (maxHours > 0 && !(a.hours > 0 && a.hours <= maxHours)) return [];
    if (
      query &&
      !a.tags?.some((t) => t.toLowerCase().includes(query.trim().toLowerCase()))
    )
      return [];
    const matches = (a.tags ?? [])
      .map((tag) => ({ tag, n: (affinity.get(tag) ?? 0) - weight(a) }))
      .filter((x) => x.n > 0.01)
      .sort((a, b) => b.n - a.n)
      .slice(0, 2);
    const days = a.last ? Math.floor((now - a.last * 1000) / day) : null;
    const fresh = a.minutes === 0 && !a.last;
    const resume = days !== null && days >= 30 && (a.minutes ?? 0) >= 30;
    const p = a.progress;
    const partial = !!p && p.unlocked > 0 && p.unlocked < p.total;
    if (mode === 3) {
      if (a.kind !== "Famiglia" || !wishes.has(a.id)) return [];
    } else if (
      !a.subscribed ||
      (mode === 1 && !fresh) ||
      (mode === 2 && !resume)
    )
      return [];
    let why =
      mode === 3
        ? "In wishlist e condiviso in famiglia"
        : fresh
          ? "Mai avviato"
          : days !== null
            ? "Ultima partita " + days + " giorni fa"
            : "Già in libreria";
    if (matches.length)
      why +=
        " · In linea con i tuoi gusti · " +
        matches.map((x) => x.tag).join(", ");
    const score =
      matches.reduce((n, x) => n + Math.min(14, x.n * 2), 0) +
      (a.installed ? 40 : 0) +
      (fresh ? 20 : 0) +
      (resume ? 15 : 0) +
      (partial ? 10 : 0) +
      ((Math.imul(a.id ^ seed, 2654435761) >>> 0) % 17);
    return [{ a, why, score }];
  });
  return choices.sort((x, y) => y.score - x.score);
}
type Point = { time: number; minutes: Record<string, number> };
export function record(history: Point[], rows: Row[], time = Date.now()) {
  const minutes: Record<string, number> = {};
  for (const a of rows)
    if (a.game && a.minutes != null && a.minutes >= 0)
      minutes[a.id] = a.minutes;
  if (!Object.keys(minutes).length) throw Error("empty");
  const kept = history.filter((p) => time - p.time <= 60 * day);
  const first = kept[0];
  const previous = kept[kept.length - 1];
  if (
    previous &&
    previous !== first &&
    Math.floor(previous.time / day) === Math.floor(time / day)
  )
    kept.pop();
  kept.push({ time, minutes });
  const delta = Object.entries(minutes).reduce(
    (sum, [id, n]) => sum + Math.max(0, n - (first?.minutes[id] ?? n)),
    0,
  );
  return { points: kept, delta, start: first?.time ?? time };
}
function account() {
  const id = (window as any).friendStore?.currentUserSteamID?.GetAccountID();
  if (!Number.isSafeInteger(id) || id <= 0) throw Error("account");
  return id;
}
export async function save(data: Data, clear = false) {
  const id = account();
  if (data.accountId !== id) throw Error("profile");
  if (!clear && !data.status.includes("catalog-ok")) throw Error("catalog");
  const db = await new Promise<IDBDatabase>((ok, fail) => {
    const req = indexedDB.open("local.library.explorer.v1." + id, 1);
    req.onupgradeneeded = () => req.result.createObjectStore("history");
    req.onsuccess = () => ok(req.result);
    req.onerror = () => fail(req.error);
  });
  try {
    return await new Promise<string>((ok, fail) => {
      if (account() !== id) throw Error("changed");
      const tx = db.transaction("history", "readwrite"),
        store = tx.objectStore("history");
      let result = "Storico eliminato";
      tx.oncomplete = () => ok(result);
      tx.onabort = () => fail(tx.error);
      if (clear) {
        store.clear();
        return;
      }
      const request = store.get("days");
      request.onsuccess = () => {
        try {
          const { points, delta, start } = record(
            request.result ?? [],
            data.rows,
          );
          store.put(points, "days");
          const verify = store.get("days");
          verify.onsuccess = () => {
            if (verify.result?.at(-1)?.time !== points[points.length - 1].time)
              tx.abort();
          };
          result =
            "Dal " +
            new Date(start).toLocaleDateString("it-IT") +
            " · " +
            Math.floor(delta / 60) +
            " h " +
            (delta % 60) +
            " min rilevati";
        } catch {
          tx.abort();
        }
      };
    });
  } finally {
    db.close();
  }
}
