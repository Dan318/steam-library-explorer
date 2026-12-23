export async function query(
  text: string,
  update: (s: string) => void,
  api = backend,
) {
  if (!text.trim()) throw Error("size");
  const status = await api.askCodex(text);
  if (status !== "ok") throw Error(status);
  try {
    for (let n = 0; n < 230; n++) {
      await new Promise((r) => setTimeout(r, 500));
      const raw = await api.readCodex();
      const data = typeof raw === "string" ? JSON.parse(raw) : raw;
      if (data.error) throw Error(data.error);
      if (typeof data.answer === "string") update(data.answer);
      if (data.status === "done") return;
    }
    throw Error("timeout");
  } catch (e) {
    await api.resetCodex().catch(() => {});
    throw e;
  }
}
export const errors: Record<string, string> = {
  temp: "Directory temporanea non disponibile.",
  setup: "Impossibile inizializzare il collegamento a Codex.",
  expired: "Sessione scaduta. Riprova.",
  login: "Accedi a Codex con ChatGPT. Le chiavi API non sono accettate.",
  cli: "Codex non si è avviato. Controlla la versione e il percorso.",
  thread: "Codex non ha creato la sessione temporanea.",
  policy: "Sessione non compatibile con la modalità di sola lettura.",
  tool: "Richiesta di strumenti interrotta.",
  turn: "Risposta non disponibile. Controlla connessione e limiti del piano.",
  runtime: "Node non disponibile. Controlla PATH o STEAM_EXPLORER_NODE e riavvia Steam.",
  size: "Testo vuoto o troppo lungo. Riduci l’anteprima.",
  busy: "È già in corso una domanda.",
  timeout: "Tempo di risposta scaduto.",
};
