import { Control } from "./Control";
import { useEffect, useState } from "react";
import type { Data } from "./local";
import { details } from "./details";
function Content({ id }: { id: number }) {
  const [info, set] = useState<Awaited<ReturnType<typeof details>>>(null);
  useEffect(() => {
    let active = true;
    details((window as any).appDetailsCache, id).then((v) => {
      if (active) set(v);
    });
    return () => {
      active = false;
    };
  }, [id]);
  if (!info) return <>Lettura cache…</>;
  return (
    <>
      <p>{info.text || "Descrizione assente nella cache"}</p>
      <details>
        <summary>
          Achievement in cache · {info.items.length}{" "}
          {info.total > 0 && "su " + info.total} · elenco potenzialmente
          parziale
        </summary>
        {info.items.map((x, i) => (
          <p key={i}>
            {x.done ? "✓ Sbloccato" : "○ Da sbloccare"}{" "}
            {x.done && x.date > 0
              ? new Date(x.date * 1000).toLocaleDateString()
              : ""}{" "}
            · <b>{x.name}</b>
            <br />
            {x.description}
          </p>
        ))}
      </details>
    </>
  );
}
export function Card({ a }: { a: Data["rows"][number] }) {
  const [open, set] = useState(false);
  return (
    <details onToggle={(e) => set(e.currentTarget.open)}>
      <summary style={{ cursor: "pointer", color: "#93ccef" }}>
        {a.genres.join(", ") || "Scheda"} ·{" "}
        {a.hours ? "Storia ≈ " + a.hours + " h" : "Durata ignota"}
      </summary>
      <p>{a.tags.join(" · ") || "Tag non disponibili"}</p>
      {open && <Content key={a.id} id={a.id} />}
    </details>
  );
}

type Game = Data["rows"][number];
export function Cover({ a }: { a: Game }) {
  const [failed, fail] = useState("");
  return (
    <Control id={a.id} name={a.name} action="library">
      <span>{a.name?.slice(0, 1)}</span>
      {a.cover && failed !== a.cover && (
        <img
          src={a.cover}
          loading="lazy"
          decoding="async"
          alt=""
          onError={() => fail(a.cover)}
        />
      )}
    </Control>
  );
}
export function Progress({ a }: { a: Game }) {
  const p = a.progress;
  return (
    <div className="le-progress">
      <span>
        {a.minutes == null
          ? "—"
          : a.minutes === 0
            ? "Mai avviato"
            : (a.minutes / 60).toLocaleString("it-IT", {
                maximumFractionDigits: 1,
              }) + " h giocate"}
      </span>
      {p?.total > 0 && (
        <>
          <span title="Achievement sbloccati">
            ★ {p.unlocked} / {p.total}
          </span>
          <div>
            <i
              style={{
                width: Math.min(100, (p.unlocked / p.total) * 100) + "%",
              }}
            />
          </div>
        </>
      )}
    </div>
  );
}
