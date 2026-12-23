import { query, errors } from "./codex";
import { Component, useState, useEffect, useRef, type ReactNode } from "react";
import type { Data } from "./local";
import { prepare, type Options } from "./prompt";
const site = "https://chatgpt.com/";
function external() {
  (window as any).SteamClient.System.OpenInSystemBrowser(site);
}
class Guard extends Component<{ children: ReactNode; close: () => void }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    this.props.close();
    console.warn("[LibraryAudit] chat-unavailable");
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}
function NativeChat({ host, close }: { host: any; close: () => void }) {
  const { Popup, useBrowser, View } = host;
  const [parent, setParent] = useState<any>();
  const [browser, visible] = useBrowser(
    parent,
    "SteamLibraryExplorerChat",
    site,
  );
  return (
    <Popup
      refPopup={setParent}
      strTitle="ChatGPT · Steam Library Explorer"
      onDismiss={close}
      resizable={true}
      popupWidth={980}
      popupHeight={760}
      minWidth={520}
      minHeight={400}
    >
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          height: "100%",
          flex: 1,
          minHeight: 0,
        }}
      >
        <div style={{ padding: 10, color: "#b9d1e4", background: "#182735" }}>
          ChatGPT · Incolla con Ctrl+V, controlla e invia.{" "}
          <button onClick={external}>Apri nel browser</button>
        </div>
        {browser && (
          <View
            browser={browser}
            visible={visible}
            onClose={close}
            style={{ flex: 1, minHeight: 300 }}
          />
        )}
      </div>
    </Popup>
  );
}
function host() {
  try {
    const h = (window as any).__leChatHost?.();
    return h?.Popup && h.View && typeof h.useBrowser === "function" ? h : null;
  } catch {
    return null;
  }
}
export function ChatHost() {
  const [active, set] = useState<any>(null);
  useEffect(() => {
    const open = (event: Event) => {
      const api = host();
      if (!api) return;
      event.preventDefault();
      if (!active) set(api);
    };
    window.addEventListener("le-chat-open", open);
    return () => window.removeEventListener("le-chat-open", open);
  }, [active]);
  return active ? (
    <Guard close={() => set(null)}>
      <NativeChat host={active} close={() => set(null)} />
    </Guard>
  ) : null;
}
const labels: Record<keyof Options, string> = {
  history: "Ore, ultime partite e gusti",
  progress: "Achievement",
  family: "Steam Families",
  wishlist: "Wishlist",
};
export function Chat({ data }: { data: Data }) {
  const [question, ask] = useState(""),
    [draft, edit] = useState<string | null>(null),
    [message, tell] = useState("");
  const [options, choose] = useState<Options>({
    history: true,
    progress: true,
    family: true,
    wishlist: false,
  });
  const preview = useRef<HTMLTextAreaElement>(null);
  const [busy, setBusy] = useState(false),
    [include, setInclude] = useState(true),
    [turns, setTurns] = useState<{ question: string; answer: string }[]>([]);
  async function submit() {
    if (busy || !question.trim()) return;
    const text =
      draft ?? (include ? prepare(data, question, options) : question.trim());
    if (!text.trim()) return;
    if (
      !Number.isSafeInteger(data.accountId) ||
      data.accountId <= 0 ||
      data.accountId !==
        (window as any).friendStore?.currentUserSteamID?.GetAccountID?.()
    ) {
      tell("Profilo cambiato. Aggiorna la libreria.");
      return;
    }
    setBusy(true);
    tell("");
    const previous = turns.slice(-5);
    const render = (answer: string) =>
      setTurns([...previous, { question: question.trim(), answer }]);
    render("Risposta in preparazione…");
    try {
      await query(text, render);
      ask("");
      edit(null);
    } catch (e) {
      render(
        errors[(e as Error).message] ??
          "Codex non disponibile. Verifica Millennium e riprova.",
      );
    } finally {
      setBusy(false);
    }
  }
  function reset() {
    edit(null);
    tell("");
  }
  function open() {
    if (window.dispatchEvent(new Event("le-chat-open", { cancelable: true })))
      tell(
        "Finestra Steam non disponibile. Usa Browser esterno e incolla il testo se lo hai copiato.",
      );
  }
  async function copy() {
    const el = preview.current;
    if (!el || !draft?.trim()) return;
    el.focus();
    el.select();
    try {
      if (!el.ownerDocument.execCommand("copy"))
        await el.ownerDocument.defaultView.navigator.clipboard.writeText(draft);
    } catch {
      tell("Testo selezionato. Premi Ctrl+C, poi apri ChatGPT.");
      return;
    }
    tell("Copiato. Incolla con Ctrl+V nella chat ufficiale e premi Invio.");
    open();
  }
  return (
    <section className="le-chat">
      <h2>Chat AI · Codex</h2>
      <p>
        Usa il tuo piano ChatGPT. Invio manda la domanda e i dati selezionati a
        OpenAI. Ogni domanda è indipendente. Maiusc + Invio va a capo.
      </p>
      {turns.map((t, i) => (
        <div
          key={i}
          style={{
            padding: 14,
            background: "#162534",
            marginBottom: 10,
            whiteSpace: "pre-wrap",
          }}
        >
          <b style={{ color: "#85ceff" }}>{t.question}</b>
          <p aria-live="polite">{t.answer}</p>
        </div>
      ))}
      {turns.length > 0 && (
        <button disabled={busy} onClick={() => setTurns([])}>
          Svuota conversazione
        </button>
      )}
      <fieldset disabled={busy} style={{ border: 0, padding: 0, minWidth: 0 }}>
        <textarea
          onKeyDown={(e) => {
            if (
              e.key === "Enter" &&
              !e.shiftKey &&
              !e.nativeEvent.isComposing
            ) {
              e.preventDefault();
              if (!e.repeat && e.isTrusted) void submit();
            }
          }}
          spellCheck={false}
          autoComplete="off"
          rows={3}
          maxLength={2000}
          value={question}
          placeholder="Quale RPG della mia libreria potrei riprendere stasera?"
          aria-label="Domanda per Codex"
          onChange={(e) => {
            ask(e.target.value);
            reset();
          }}
        />
        <label>
          <input
            type="checkbox"
            checked={include}
            onChange={() => {
              setInclude(!include);
              reset();
            }}
          />{" "}
          Includi dati della libreria
        </label>
        {include && (
          <>
            <div className="le-tools">
              {(Object.keys(labels) as (keyof Options)[]).map((k) => (
                <label key={k}>
                  <input
                    type="checkbox"
                    checked={options[k]}
                    onChange={() => {
                      choose({ ...options, [k]: !options[k] });
                      reset();
                    }}
                  />
                  {labels[k]}
                </label>
              ))}
            </div>
            <p>
              Fino a 12 giochi visibili con titolo, tag, installazione e durata
              stimata. Wishlist facoltativa fino a 10 titoli. Nessun
              identificativo account.
            </p>
          </>
        )}
        <div>
          <button
            disabled={
              !question.trim() || busy || (draft !== null && !draft.trim())
            }
            onClick={(e) => {
              if (e.isTrusted) void submit();
            }}
          >
            {busy
              ? "In corso…"
              : draft
                ? "Invia anteprima a Codex"
                : "Invia a Codex"}
          </button>
        </div>
        <button
          disabled={!question.trim()}
          onClick={() => {
            edit(include ? prepare(data, question, options) : question.trim());
            tell("");
          }}
        >
          Anteprima locale
        </button>{" "}
        <button onClick={open}>ChatGPT web</button>{" "}
        <button onClick={external}>Browser esterno</button>
        {draft !== null && (
          <>
            <h3>Testo da condividere</h3>
            <textarea
              spellCheck={false}
              autoComplete="off"
              aria-label="Anteprima modificabile"
              rows={10}
              value={draft}
              ref={preview}
              onChange={(e) => {
                edit(e.target.value);
                tell("");
              }}
            />
            <p>
              Puoi rimuovere qualsiasi dato. Gli appunti di Windows possono
              essere sincronizzati o conservati nella cronologia.
            </p>
            <button disabled={!draft.trim()} onClick={copy}>
              Copia e apri ChatGPT
            </button>{" "}
            <button
              onClick={() => {
                reset();
                ask("");
              }}
            >
              Cancella bozza
            </button>
          </>
        )}
      </fieldset>
      <p role="status">{message}</p>
    </section>
  );
}
