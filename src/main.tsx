import { StrictMode } from "react";
import { createRoot, hydrateRoot } from "react-dom/client";
import { App } from "./app/App.tsx";
import { ServerPath } from "./platform/router.tsx";
import "./app/shell.css";
import "./components/components.css";

const root = document.getElementById("root")!;
const app = (
  <StrictMode>
    <ServerPath value={root.dataset.path ?? null}>
      <App />
    </ServerPath>
  </StrictMode>
);

// Built pages arrive prerendered (see scripts/build/prerender.mjs), marked
// with the path they were rendered for; the development server sends an
// empty root.
if (root.dataset.path !== undefined) hydrateRoot(root, app);
else createRoot(root).render(app);
