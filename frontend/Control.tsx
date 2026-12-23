import { createContext, useContext, useState, type ReactNode } from "react";
import { dispatch, type Action } from "./actions";
export const CloseExplorer = createContext<() => void>(() => {});
export function Control({
  id,
  action,
  name,
  children,
}: {
  id: number;
  action: Action;
  name: string;
  children?: ReactNode;
}) {
  const close = useContext(CloseExplorer);
  const [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  const cover = action === "library",
    play = action === "play";
  const label = cover ? "Apri nella Libreria" : play ? "Gioca" : "Installa";
  return (
    <>
      <button
        type="button"
        className={
          cover ? "le-art" : play ? "le-action le-play" : "le-action le-install"
        }
        disabled={busy}
        title={label + " · " + name}
        aria-label={label + " · " + name}
        onClick={async () => {
          if (busy) return;
          setBusy(true);
          setError("");
          try {
            await dispatch(window, id, action);
            close();
          } catch (e) {
            setError(
              e instanceof Error && e.message === "changed"
                ? "Stato cambiato. Premi Aggiorna."
                : "Comando non disponibile. Riprova dalla Libreria.",
            );
          } finally {
            setBusy(false);
          }
        }}
      >
        {cover ? (
          children
        ) : (
          <>
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="currentColor"
              aria-hidden="true"
            >
              <path
                d={
                  play
                    ? "M5 3v18l15-9z"
                    : "M10 3h4v8h4l-6 6-6-6h4zM3 16h3v3h12v-3h3v6H3z"
                }
              />
            </svg>
            {label}
          </>
        )}
      </button>
      {error && (
        <span role="alert" className="le-error">
          {error}
        </span>
      )}
    </>
  );
}
