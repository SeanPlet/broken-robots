import { StrictMode } from "react";
import { prerenderToNodeStream } from "react-dom/static";
import { App } from "./app/App.tsx";
import { ServerPath } from "./platform/router.tsx";

// The prerender step's half of the app, built with `vite build --ssr`. It
// renders each route to HTML once at build time (waiting for the page's
// lazily loaded module), so visitors and crawlers get real content
// before any JavaScript runs.

export {
  gameCatalog,
  pagePaths,
  publicGames,
  resolvePage,
  validateCatalog,
} from "./games/catalog.ts";
export { pageSource } from "./app/pages.ts";
export { headFor, renderHead } from "./platform/head.ts";
export { publicGameData } from "./games/public-data.ts";

export async function render(path: string) {
  const { prelude } = await prerenderToNodeStream(
    <StrictMode>
      <ServerPath value={path}>
        <App />
      </ServerPath>
    </StrictMode>,
    // React sends a page this long in a hidden block that a script reveals
    // later. These pages are files, not streams, so they are kept whole: they
    // paint at once, and can be read without JavaScript.
    { progressiveChunkSize: Number.MAX_SAFE_INTEGER },
  );
  let html = "";
  for await (const chunk of prelude) html += chunk;
  return html;
}
