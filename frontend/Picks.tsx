import { Control } from "./Control";
import { Card, Cover, Progress } from "./Card";
import { useEffect, useState } from "react";
import { save, suggest, type Data } from "./local";
export function Picks({ data }: { data: Data }) {
  const [query, filter] = useState(""),
    [max, cap] = useState(""),
    [mode, pick] = useState(0),
    [only, toggle] = useState(false),
    [seed, shuffle] = useState(0),
    [history, status] = useState("Verifica archivio…"),
    [confirm, ask] = useState(false);
  useEffect(() => {
    let active = true;
    save(data).then(
      (s) => {
        if (active) status(s);
      },
      () => {
        if (active) status("Storico non disponibile");
      },
    );
    return () => {
      active = false;
    };
  }, [data]);
  const list = suggest(data, mode, only, seed, Date.now(), query, Number(max));
  return (
    <section>
      <div className="le-tabs">
        {[
          "Stasera",
          "Mai avviati",
          "Da riprendere",
          "Wishlist in famiglia",
        ].map((label, i) => (
          <button
            key={i}
            aria-pressed={mode === i}
            onClick={() => {
              pick(i);
              shuffle(0);
            }}
          >
            {label}
          </button>
        ))}
      </div>
      <div className="le-tools">
        <label>
          <input
            type="checkbox"
            checked={only}
            onChange={() => toggle(!only)}
          />{" "}
          Solo installati
        </label>{" "}
        <input
          placeholder="Genere o tag"
          value={query}
          onChange={(e) => {
            filter(e.target.value);
            shuffle(0);
          }}
        />{" "}
        <input
          style={{ width: 110 }}
          type="number"
          min="0"
          placeholder="Ore max"
          value={max}
          onChange={(e) => {
            cap(e.target.value);
            shuffle(0);
          }}
        />{" "}
        · {list.length} giochi{" "}
        {list.length > 3 && (
          <button onClick={() => shuffle(seed + 3)}>Altre proposte</button>
        )}
      </div>
      <div className="le-grid">
        {mode === 3 && !data.wishes ? (
          <p>Wishlist non disponibile. Riprova dopo aver aperto il Negozio.</p>
        ) : !list.length ? (
          <p>Nessun gioco con questi criteri.</p>
        ) : (
          Array.from({ length: Math.min(3, list.length) }, (_, i) => {
            const { a, why } = list[(seed + i) % list.length];
            return (
              <article key={a.id}>
                <div className="le-top">
                  <Cover a={a} />
                  <div className="le-info">
                    <small className={a.installed ? "le-green" : ""}>
                      {a.installed ? "● Installato" : "Da installare"}
                    </small>
                    <h3>{a.name}</h3>
                    <div className="le-tags">
                      {a.tags.slice(0, 3).map((t) => (
                        <span key={t}>{t}</span>
                      ))}
                    </div>
                  </div>
                </div>
                <div className="le-body">
                  <div className="le-why">{why}</div>
                  <Progress a={a} />
                  <Control
                    id={a.id}
                    name={a.name}
                    action={a.installed ? "play" : "install"}
                  />
                  <Card a={a} />
                </div>
              </article>
            );
          })
        )}
      </div>
      <details className="le-meta">
        <summary>Storico e criteri dei consigli</summary>
        <small>
          Ore max considera solo le stime HLTB in cache per la storia
          principale. Disponibilità delle copie da verificare in Steam. Gli
          achievement non misurano il completamento della storia.
        </small>
        <p>{history} · storico locale fino a 60 giorni</p>
        {confirm ? (
          <>
            <button
              onClick={() => {
                ask(false);
                save(data, true).then(status, () =>
                  status("Errore di eliminazione"),
                );
              }}
            >
              Conferma eliminazione
            </button>
            <button onClick={() => ask(false)}>Annulla</button>
          </>
        ) : (
          <button onClick={() => ask(true)}>Cancella storico</button>
        )}
      </details>
    </section>
  );
}
