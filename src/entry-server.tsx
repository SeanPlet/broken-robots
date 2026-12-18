import { StrictMode } from "react";
import { prerenderToNodeStream } from "react-dom/static";
import { App } from "./app/App.tsx";
import { ServerPath } from "./platform/router.tsx";

// The prerender step's half of the app, built with `vite build --ssr`. It
// renders each route to HTML once at build time (waiting for the game's
// lazily loaded experience), so visitors and crawlers get real content
// before any JavaScript runs.

export {
  gameCatalog,
  pagePaths,
  publicGames,
  resolvePage,
  validateCatalog,
} from "./games/catalog.ts";
export { headFor, renderHead } from "./platform/head.ts";

export async function render(path: string) {
  const { prelude } = await prerenderToNodeStream(
    <StrictMode>
      <ServerPath value={path}>
        <App />
      </ServerPath>
    </StrictMode>,
  );
  let html = "";
  for await (const chunk of prelude) html += chunk;
  return html;
}
