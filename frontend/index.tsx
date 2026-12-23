import { Chat, ChatHost } from "./Chat";
import { CloseExplorer } from "./Control";
import { theme } from "./theme";
import { Card, Cover, Progress } from "./Card";
import { details } from "./details";
import { useEffect } from "react";
let hours: Record<number, number> = {};
async function load() {
  try {
    const raw = await backend.localDurations();
    const parsed = typeof raw === "string" ? JSON.parse(raw) : raw;
    hours = parsed ?? {};
    console.info(
      "[LibraryAudit] " +
        (Object.keys(hours).length ? "duration-loaded" : "duration-empty"),
    );
  } catch {
    console.info("[LibraryAudit] duration-failed");
  }
}
import { Picks } from "./Picks";
import { save, suggest } from "./local";
import { definePlugin } from "millennium";
import { useState } from "react";
import { scan } from "./scan";
function read() {
  try {
    return scan(window as any, hours);
  } catch {
    return null;
  }
}
function Panel() {
  const [chat, toggleChat] = useState(false);
  const [data, set] = useState(read),
    [q, search] = useState(""),
    [kind, filter] = useState(""),
    [limit, more] = useState(40);
  useEffect(() => {
    let active = true;
    load().then(() => {
      if (active) set(read());
    });
    return () => {
      active = false;
    };
  }, []);
  const rows = data?.rows ?? [],
    shown = rows.filter(
      (a) =>
        (!kind || a.kind === kind) &&
        [a.name, ...a.tags].some((t) =>
          t?.toLowerCase().includes(q.toLowerCase()),
        ),
    );
  return (
    <div className="le-shell">
      <style>{theme}</style>
      <header>
        <div>
          <div className="le-kicker">LA TUA LIBRERIA</div>
          <h2>Steam Library Explorer</h2>
        </div>
        <button
          onClick={async () => {
            await load();
            set(read());
          }}
        >
          Aggiorna
        </button>
      </header>
      <div className="le-tabs">
        <button aria-pressed={!chat} onClick={() => toggleChat(false)}>
          Libreria
        </button>
        <button aria-pressed={chat} onClick={() => toggleChat(true)}>
          Chat AI
        </button>
      </div>
      {chat && data ? (
        <Chat data={data} key={data.accountId} />
      ) : (
        <>
          <div className="le-stats">
            {[
              ["Elementi", rows.length],
              ["Visibili", rows.filter((a) => a.visible).length],
              ["Installati", rows.filter((a) => a.installed).length],
              [
                "In famiglia",
                rows.filter((a) => a.visible && a.kind === "Famiglia").length,
              ],
              [
                "Ore giocate",
                Math.round(rows.reduce((n, a) => n + (a.minutes ?? 0), 0) / 60),
              ],
            ].map(([label, n]) => (
              <span key={label}>
                <b>{n.toLocaleString("it-IT")}</b> {label}
              </span>
            ))}
          </div>
          {data ? (
            <Picks data={data} />
          ) : (
            <p>Apri la Libreria e premi Aggiorna.</p>
          )}
          <details className="le-meta">
            <summary>
              Lista desideri · {data?.wishlist?.length ?? "non in cache"}
            </summary>
            {data?.wishlist?.map((t, i) => (
              <div key={i}>{t}</div>
            ))}
          </details>
          <h2>Raccolta</h2>
          <div className="le-tabs">
            {["", "Personale", "Famiglia", "Altra condivisione", "Altro"].map(
              (k) => (
                <button
                  key={k}
                  aria-pressed={kind === k}
                  onClick={() => {
                    filter(k);
                    more(40);
                  }}
                >
                  {k || "Tutti"} (
                  {rows.filter((a) => !k || a.kind === k).length})
                </button>
              ),
            )}
          </div>
          <div className="le-tools">
            <input
              placeholder="Titolo, genere o tag"
              value={q}
              onChange={(e) => search(e.target.value)}
            />{" "}
            {shown.length} risultati · più recenti prima
          </div>
          {shown.slice(0, limit).map((a) => (
            <div key={a.id} className="le-row">
              <Cover a={a} />
              <div>
                <strong>{a.name}</strong> · {a.kind}{" "}
                {a.visible ? "" : "· fuori vista"}{" "}
                {a.installed ? "· installato" : ""}
                <br />
                {a.last
                  ? new Date(a.last * 1000).toLocaleDateString()
                  : "Nessuna data"}
                <Progress a={a} />
                <Card a={a} />
              </div>
            </div>
          ))}
          {shown.length > limit && (
            <button onClick={() => more(limit + 40)}>Altri 40</button>
          )}
          <details className="le-meta">
            <summary>Diagnostica locale</summary>
            {data?.status} · Progressi in cache{" "}
            {rows.filter((a) => a.progress?.total).length}
          </details>
        </>
      )}
    </div>
  );
}
export default definePlugin(() => {
  (window as any).__libraryExplorerButton = ToolbarButton;
  window.dispatchEvent(new Event("library-explorer-ready"));
  void load();
  let attempts = 0;
  function probe() {
    const d = read();
    if (
      ++attempts < 8 &&
      (!d ||
        !d.status.includes("family-ok") ||
        !d.wishlist?.length ||
        d.status.includes("unavailable"))
    )
      probeTimer = window.setTimeout(probe, 3000);
    else if (d) {
      void (async () => {
        const w = window as any;
        if (
          typeof w.SteamClient?.URL?.ExecuteSteamURL === "function" &&
          typeof w.SteamClient?.Installs?.OpenInstallWizard === "function" &&
          d.rows.some(
            (a) =>
              a.game &&
              w.appStore?.GetAppOverviewByAppID?.(a.id)?.installed ===
                a.installed,
          )
        )
          console.info("[LibraryAudit] controls-ok");
        try {
          const h = (window as any).__leChatHost();
          if (h.Popup && h.View && typeof h.useBrowser === "function")
            console.info("[LibraryAudit] chat-host-ok");
        } catch {}
        const sample = d.rows.find((a) => a.cover);
        if (sample) {
          const img = new Image();
          img.onload = () => console.info("[LibraryAudit] cover-ok");
          img.onerror = () => console.info("[LibraryAudit] cover-error");
          img.src = sample.cover;
        } else console.info("[LibraryAudit] cover-unavailable");
        let desc = false,
          ach = false;
        for (const a of d.rows
          .filter((a) => a.progress?.total && a.visible)
          .slice(0, 6)) {
          const info = await details((window as any).appDetailsCache, a.id);
          desc ||= !!info.text;
          ach ||= !!info.items.length;
          if (desc && ach) break;
        }
        console.info(
          "[LibraryAudit] " +
            [
              ["tags", d.rows.some((a) => a.tags.length)],
              ["genres", d.rows.some((a) => a.genres.length)],
              ["hours", d.rows.some((a) => a.hours > 0)],
              ["description", desc],
              ["individual", ach],
            ]
              .map(([k, v]) => k + (v ? "-ok" : "-missing"))
              .join(" "),
        );
      })();
      const ok =
        [0, 1, 2, 3].every((i) =>
          suggest(d, i, false, 0).every(
            ({ a }) =>
              a.visible &&
              a.game &&
              (i !== 3 || (a.kind === "Famiglia" && d.wishes?.includes(a.id))),
          ),
        ) && suggest(d, 0, false, 0).length > 0;
      console.info(
        "[LibraryAudit] " + d.status + (ok ? " picks-ok" : " picks-failed"),
      );
      save(d).then(
        () => console.info("[LibraryAudit] storage-ok"),
        () => console.warn("[LibraryAudit] storage-unavailable"),
      );
    }
  }
  let probeTimer = window.setTimeout(probe, 4000);
  let timer = 0;
  const sub = (
    window as any
  ).SteamClient?.GameSessions?.RegisterForAppLifetimeNotifications?.(() => {
    window.clearTimeout(timer);
    timer = window.setTimeout(() => {
      const d = read();
      if (d) save(d).catch(() => {});
    }, 15000);
  });
  return {
    onDismount() {
      delete (window as any).__libraryExplorerButton;
      window.dispatchEvent(new Event("library-explorer-ready"));
      popup?.Close();
      popup = undefined;
      window.clearTimeout(timer);
      window.clearTimeout(probeTimer);
      sub?.unregister?.();
    },
    icon: <span>LE</span>,
    content: <Panel />,
  };
});
import { useRef } from "react";
let popup: { Close: () => void } | undefined;
function ToolbarButton({ button, icon }: { button: string; icon: string }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [visible, show] = useState(false);
  const [large, maximize] = useState(false);
  const win = useRef<any>(null);
  const Popup = (window as any).__leChatHost?.()?.Popup;
  function close() {
    ref.current?.close();
    show(false);
    popup = undefined;
  }
  function openExplorer() {
    if (visible) {
      win.current?.SteamClient?.Window?.BringToFront?.();
      return;
    }
    if (Popup) {
      popup = { Close: close };
      show(true);
      return;
    }
    const el = ref.current;
    if (!el || el.open) return;
    el.showModal();
    popup = { Close: close };
    show(true);
  }
  return (
    <>
      <div
        className={button}
        aria-label="Steam Library Explorer"
        role="button"
        tabIndex={0}
        ref={(el) => {
          if (el) console.info("[LibraryAudit] toolbar-mounted");
          if (el)
            window.setTimeout(() => {
              const r = el.getBoundingClientRect(),
                n = el.ownerDocument
                  .querySelector(
                    ".g6Q-3IUe2mE-:not([aria-label='Steam Library Explorer'])",
                  )
                  ?.getBoundingClientRect();
              if (
                n &&
                r.width > 0 &&
                n.left >= r.right - 1 &&
                Math.abs(n.width - r.width) < 2 &&
                Math.abs(n.height - r.height) < 2
              )
                console.info("[LibraryAudit] toolbar-ok");
              else console.info("[LibraryAudit] toolbar-check");
            }, 2000);
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            e.currentTarget.click();
          }
        }}
        onClick={openExplorer}
      >
        <svg
          className={icon}
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="currentColor"
          aria-hidden="true"
        >
          <circle
            cx="12"
            cy="12"
            r="10"
            stroke="currentColor"
            strokeWidth="2"
            fill="none"
          />
          <path
            fillRule="evenodd"
            d="M18.5 5.5 14 14 5.5 18.5 10 10ZM12 10.7a1.3 1.3 0 1 0 0 2.6 1.3 1.3 0 1 0 0-2.6"
          />
        </svg>
      </div>
      {Popup ? (
        visible && (
          <Popup
            strTitle="Steam Library Explorer"
            refPopup={win}
            onDismiss={close}
            resizable={true}
            popupWidth={1120}
            popupHeight={800}
            minWidth={480}
            minHeight={390}
          >
            <div
              className="le-native"
              style={{ width: "100%", height: "100%", minHeight: 0, flex: 1 }}
            >
              <CloseExplorer.Provider value={close}>
                <Panel />
              </CloseExplorer.Provider>
            </div>
          </Popup>
        )
      ) : (
        <dialog
          aria-label="Steam Library Explorer"
          className={large ? "le-dialog le-large" : "le-dialog"}
          ref={ref}
          onCancel={close}
          onClose={() => {
            show(false);
            popup = undefined;
          }}
          onClick={(e) => e.stopPropagation()}
          onKeyDown={(e) => e.stopPropagation()}
        >
          {visible && (
            <CloseExplorer.Provider value={close}>
              <div className="le-frame">
                <button
                  type="button"
                  aria-label={large ? "Ripristina" : "Ingrandisci"}
                  title={large ? "Ripristina" : "Ingrandisci"}
                  onClick={() => maximize(!large)}
                >
                  {large ? "❐" : "□"}
                </button>
                <button type="button" aria-label="Chiudi" onClick={close}>
                  ✕
                </button>
              </div>
              <Panel />
              <div className="le-foot">
                {large
                  ? "Usa Ripristina per ridimensionare"
                  : "Trascina l’angolo per ridimensionare ↘"}
              </div>
            </CloseExplorer.Provider>
          )}
        </dialog>
      )}
      <ChatHost />
    </>
  );
}
