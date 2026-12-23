# Steam Library Explorer

[Guida in italiano](README.it.md) · Experimental Windows plugin for [Millennium](https://github.com/SteamClientHomebrew/Millennium) · MIT

Open the compass beside Steam’s announcements button to browse your games, explore Steam Families titles and find something to play. The interface is currently in Italian.

## What you can do

- Filter by ownership, genre, tags, installation status and estimated story length.
- See local picks for tonight, unplayed games, games to revisit and wishlist matches in Steam Families.
- Open library pages from game covers and request Steam’s play or installation flow.
- Ask Codex for recommendations. For example, “Which games have I left unfinished that I could pick up this weekend?”

Steam controls which shared games are visible and whether a copy is available. Covers, achievements, descriptions and wishlist data depend on the local cache. Playtime estimates come from the optional HowLongToBeat for Millennium cache. Achievement progress does not measure story completion.

## Install on Windows

1. Install [Millennium](https://steambrew.app/) for Steam. Download **local.library.explorer.star** from the [latest release](https://github.com/Dan318/steam-library-explorer/releases/latest). Leave the file intact.
2. Exit Steam from its menu. Copy the file to the **millennium/plugins** directory inside your Steam installation, typically `C:\Program Files (x86)\Steam\millennium\plugins`. Replace the previous copy if upgrading.
3. Restart Steam, enable **Steam Library Explorer** in Millennium and open the compass beside the announcements button. If a client update breaks the toolbar, try the plugin page in Millennium settings.

The package is unsigned and experimental. Library browsing and local picks work independently of Codex. The same package can be copied to another PC. Remove the plugin by disabling it, exiting Steam and removing its .star file.

## Set up Codex on each PC

Install [Node.js LTS](https://nodejs.org/) with npm and PATH enabled. Open a new PowerShell window under the same Windows account that runs Steam. Install the [official CLI](https://github.com/openai/codex) and choose **Sign in with ChatGPT** in the login flow.

```powershell
node --version
npm.cmd install -g @openai/codex
codex.cmd --version
codex.cmd login
codex.cmd login status
```

If you already have the standalone codex.exe on PATH, skip the npm installation and use codex.exe instead of codex.cmd. Confirm the login status says ChatGPT. Never copy credentials between PCs. Fully exit and restart Steam after setup. In **Chat AI**, uncheck **Includi dati della libreria** and send a short test question. Re-enable the checkbox for personalized advice.

The plugin looks for node.exe in Program Files or PATH and for Codex on PATH, in the user’s .local/bin or in the default Windows npm directory. For custom native installations set the Windows user variables STEAM_EXPLORER_NODE and STEAM_EXPLORER_CODEX to the full trusted paths of node.exe and codex.exe respectively, without quotes. Restart Steam after changing variables. Use a compatible CLI with app-server support. ChatGPT plan limits apply.

## Build from source

Use Node.js 25 with npm on Windows. The release build uses an explicit list of assets and does not require Codex at build time.

```powershell
npm ci
npx tsc --noEmit
npm test
npm run build
```

## Chat and privacy

Open **Chat AI** and type a question. **Anteprima locale** creates an editable preview without sending it. Press Enter or **Invia a Codex** to submit. Shift+Enter adds a line break.

Library context is enabled by default. It includes up to 12 visible games with titles, tags, installation status and cached estimates. You can exclude play history, achievement counts and family titles. Wishlist sharing is off by default and limited to 10 titles. Clear **Includi dati della libreria** to send only your question.

The local Node helper uses Codex App Server over standard input and output, checks for ChatGPT authentication and requests an ephemeral read-only session. Each submission is independent and counts toward Codex usage limits. The plugin keeps up to six exchanges in the open panel. Closing the panel does not cancel a submitted request. Temporary files can remain after a crash. The optional web mode uses the system clipboard when you choose to copy.

Steam playtime snapshots are stored locally in IndexedDB by account for up to 60 days. Use **Cancella storico** to clear them. Avoid sharing logs, screenshots or generated runtime files in issues.

## Compatibility and development

This version depends on internal Steam UI components and a specific client bundle. Steam updates can break the toolbar or wishlist. Use Millennium settings as a fallback and check **Diagnostica locale** after opening the library. Tests use synthetic data. Live game launches and installs require separate verification.

The Lua backend lives in backend/, the React interface in frontend/ and the Codex helper in resources/bridge.cjs. See [LICENSE](LICENSE) for reuse terms.
