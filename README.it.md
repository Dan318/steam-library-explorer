# Steam Library Explorer 0.6.1

Modulo locale separato per Steam Windows 11.34.72.15 e Millennium 3.8.0. Premi la bussola a sinistra del megafono nella barra superiore di Steam. Se un aggiornamento modifica la barra, resta disponibile il percorso alternativo. Apri le impostazioni di Millennium e cerca Steam Library Explorer (LE). Apri la libreria Steam e premi Aggiorna per ricalcolare i dati. I titoli più recenti sono in cima. La ricerca si combina con il filtro di licenza. Espandi Lista desideri per consultarla. I titoli non presenti nel catalogo locale possono apparire come AppID.

Il plugin usa solo dati già disponibili nel client e nelle cache locali. La scansione è locale. La scheda Chat AI invia a Codex su richiesta esplicita e mantiene una modalità web separata. Explorer non legge credenziali o cookie e non comunica con il plugin overlay. I titoli, le licenze, la wishlist e gli achievement restano in memoria nel pannello. Lo storico locale è descritto sotto. Dopo il caricamento esegue al massimo otto controlli di disponibilità e scrive unicamente indicatori di esito nella console locale.

## Installazione su Windows

1. Installa [Millennium](https://steambrew.app/) e scarica **local.library.explorer.star** dalla [release](https://github.com/Dan318/steam-library-explorer/releases/latest). Non estrarre il file.
2. Esci completamente da Steam. Copia il file nella cartella **millennium/plugins** dentro Steam, normalmente `C:\Program Files (x86)\Steam\millennium\plugins`. Per aggiornare sostituisci la copia precedente.
3. Riavvia Steam, attiva Steam Library Explorer in Millennium e premi la bussola accanto al megafono. Il pacchetto sperimentale non è firmato. Puoi usare la libreria e i consigli locali anche senza Codex.

## Configura Codex su ogni PC

Installa [Node.js LTS](https://nodejs.org/) con npm e PATH abilitati. Apri una nuova finestra PowerShell con lo stesso utente Windows che avvia Steam. Installa la [CLI ufficiale](https://github.com/openai/codex) e scegli **Sign in with ChatGPT**.

```powershell
node --version
npm.cmd install -g @openai/codex
codex.cmd --version
codex.cmd login
codex.cmd login status
```

Se hai già codex.exe nel PATH, salta il comando npm e usa codex.exe al posto di codex.cmd. Verifica che lo stato indichi ChatGPT. Non trasferire token o credenziali tra PC. Chiudi completamente e riavvia Steam. In Chat AI deseleziona Includi dati della libreria per la prima prova. Riattiva la casella per i consigli personalizzati.

Per percorsi personalizzati puoi impostare le variabili utente Windows STEAM_EXPLORER_NODE e STEAM_EXPLORER_CODEX sui percorsi completi di node.exe e codex.exe senza virgolette. Usa solo eseguibili attendibili. Riavvia Steam dopo ogni modifica. Il file .star è lo stesso per tutti i PC.

## Consigli locali

- Stasera propone tre giochi. Il punteggio privilegia giochi installati, mai avviati, da riprendere e con achievement parziali. Altre proposte cambia la selezione.
- Mai avviati richiede zero minuti e nessuna data. Un tempo sconosciuto non viene equiparato a zero.
- Da riprendere richiede almeno 30 minuti di gioco e almeno 30 giorni dall’ultima partita. Non deduce se hai completato la storia.
- Wishlist in famiglia confronta gli AppID visibili di Steam Families e della wishlist. Nessuna corrispondenza è possibile anche con dati corretti.
- Solo installati vale per tutte le viste. I suggerimenti escludono elementi nascosti, demo e collegamenti. Steam può limitare la disponibilità delle copie.

## Storico locale

IndexedDB nel contesto condiviso di Steam usa un database per account, con l'ID del profilo nel nome. Non è un archivio cifrato o isolato dagli altri plugin dello stesso contesto. Ogni rilevamento salva data, AppID dei giochi e minuti cumulativi disponibili. I rilevamenti avvengono al caricamento, nel pannello, con Aggiorna e dopo notifiche del ciclo di vita dei giochi. Il primo campione stabilisce il riferimento. Le letture dello stesso giorno UTC vengono consolidate e i campioni oltre 60 giorni vengono scartati al salvataggio successivo. Il totale somma differenze positive fra campioni confrontabili, senza stimare date o sessioni mancanti.

Usa Cancella storico e conferma per svuotare lo storico del profilo. La raccolta ricomincia dal rilevamento successivo. Per interromperla disabilita Explorer. Rimuovere il file .star non elimina IndexedDB. I consigli rimangono disponibili anche quando la persistenza fallisce.

## Interpretazione

- catalog-ok confronta gli AppID unici con GetCollectionForAppType(1). Steam include anche demo, collegamenti e altri elementi classificati come giochi.
- visible-ok confronta la vista visibile con BIsVisible. I filtri manuali della barra laterale possono cambiare il conteggio a schermo.
- family-ok confronta shared-familygroup con BIncludeInFamilyGroupCollection e richiede almeno una voce visibile di un altro proprietario. Sono due viste dello stesso client. Non prova la disponibilità immediata di una copia, non enumera licenze multiple e non include giochi esclusi dalla condivisione che Steam non espone.
- Personale significa sottoscritto senza altro proprietario indicato. Può includere titoli gratuiti. Le ore sono quelle memorizzate dal client. Gli achievement mostrano sbloccati e totale se in cache. Il trattino significa dato mancante.
- wishlist-ok, history-ok, installed-ok e cache-ok confermano dati presenti, non completezza o freschezza. Una wishlist vuota può produrre wishlist-unavailable. Il lettore wishlist dipende dal bundle verificato e può smettere di funzionare dopo un aggiornamento.
- diff indica una discrepanza. Aggiorna dopo il caricamento. Se persiste, confronta il pannello con la libreria sul PC. Non condividere screenshot o log contenenti dati personali.

## Sviluppo

Con Node 25 e npm esegui npm ci, npx tsc --noEmit, npm test e npm run build. I test usano dati sintetici. Il pacchetto è locale, sperimentale e non firmato. A Steam chiuso copia local.library.explorer.star in Steam/millennium/plugins e abilitalo da Millennium. Per rimuoverlo disattivalo, chiudi Steam ed elimina solo il relativo file .star.


## Schede e consigli nella versione 0.3

Cerca per titolo, genere o tag nella libreria. Nei consigli puoi combinare un tag o genere con Ore max. Lascia vuoto il limite per includere anche giochi senza stima. Premi Aggiorna per rileggere le stime. Espandi una scheda e poi Achievement per vedere i dettagli disponibili.

I generi sono il sottoinsieme dei tag localizzati usato dal filtro della libreria Steam. Possono differire dalle categorie editoriali del negozio. Il punteggio considera i due tag più affini agli altri giochi visibili già giocati, con peso limitato per gioco e doppio per quelli avviati negli ultimi 60 giorni. Le descrizioni e i singoli obiettivi sono consultabili nelle schede. Il punteggio usa i progressi aggregati.

Le ore indicano la durata stimata della storia principale, non il tempo residuo. Il backend legge il campo comp_main dal file cache.json nella directory di Millennium se già popolato da HLTB. Nessuna ricerca online. Stime assenti o datate sono possibili.

Il controllo iniziale cerca descrizioni e obiettivi su un campione di massimo sei giochi con progressi. Le altre schede leggono la cache Steam su richiesta. Gli indicatori in console confermano solo la presenza di esempi. Obiettivi nascosti bloccati, dati non memorizzati e versioni di cache incompatibili possono lasciare lacune.



## Interfaccia 0.4

Le schede si dispongono su una, due o tre colonne secondo la larghezza disponibile. La barra indica il progresso degli achievement. Le copertine provengono esclusivamente da GetCachedVerticalCapsuleURL del client Steam. Se manca la copia locale compare l’iniziale. Espandi la riga del genere per leggere la scheda. Storico, lista desideri e diagnostica sono sezioni espandibili.


## Comandi 0.4.1

Clic sulla copertina o sull’iniziale per aprire il gioco nella Libreria Steam. Nei consigli Gioca richiede l’avvio al client e Installa apre la procedura di installazione locale. Steam gestisce disponibilità, licenze, aggiornamenti ed eventuali conferme. Se lo stato cambia mentre il pannello è aperto, premi Aggiorna. Il pannello aperto dalla bussola si chiude dopo il comando. Se usi le impostazioni di Millennium potresti doverle chiudere per vedere la Libreria.



## Chat AI con Codex 0.6

La bussola apre una finestra Steam separata ridimensionabile. Apri Chat AI, scrivi e premi Invio o Invia a Codex. Maiusc + Invio inserisce una riga. Disattiva Includi dati della libreria per mandare solo la domanda. Anteprima locale permette di vedere e modificare il testo. Un testo modificato sostituisce il messaggio intero. Cambiare i filtri o la domanda ricrea la selezione al prossimo invio.

Il campione contiene fino a 12 giochi visibili e, se selezionata, la wishlist limitata a 10 titoli. Le preferenze si basano sui tag, sulle ore cumulative e sulla data dell’ultima partita. I progressi sono aggregati.

Ogni domanda usa una sessione effimera separata. Le ultime sei risposte rimangono nel pannello finché è aperto. Non vengono incluse nelle domande successive. Attendi la risposta prima di cambiare scheda. Chiudere la scheda non annulla un invio già effettuato.

Requisiti Windows, Node.js e Codex CLI installato con accesso ChatGPT attivo. Controlla con codex login status. Il processo locale usa Codex App Server su stdio, senza porta di ascolto. Il piano ChatGPT determina la disponibilità e i limiti di Codex. Il plugin esclude il login API, richiede il provider OpenAI e la modalità sola lettura, disabilita shell, plugin e ricerca web e interrompe la sessione se riceve richieste di autorizzazione.

Il backend scambia testo con il processo Node tramite una cartella temporanea casuale sotto TEMP. Rimuove la domanda dopo la lettura e pulisce i file al termine. Un arresto improvviso può lasciare file. Si applicano anche le impostazioni del client Codex e del servizio OpenAI. Il plugin non salva la chat nello storico della libreria.



ChatGPT web rimane disponibile separatamente. Copia e apri ChatGPT sostituisce gli appunti di sistema. Windows può conservarli o sincronizzarli. Cancella bozza non svuota gli appunti.
