export type Action = "library" | "play" | "install";
export async function dispatch(w: any, id: number, action: Action) {
  if (!Number.isSafeInteger(id) || id <= 0 || id > 0xffffffff)
    throw Error("id");
  const client = w.SteamClient;
  if (action === "library") {
    await client.URL.ExecuteSteamURL("steam://nav/games/details/" + id);
    return;
  }
  const app = w.appStore.GetAppOverviewByAppID(id);
  if (
    !app ||
    app.appid !== id ||
    app.app_type !== 1 ||
    app.installed !== (action === "play")
  )
    throw Error("changed");
  if (action === "play")
    await client.URL.ExecuteSteamURL("steam://rungameid/" + id);
  else if (action === "install")
    await client.Installs.OpenInstallWizard([id], "0");
  else throw Error("action");
}
