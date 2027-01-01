import { existsSync, readFileSync, statSync } from "node:fs";
import { join, resolve } from "node:path";
import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import { basePath } from "./scripts/build/site-url.ts";
import {
  outputFolder,
  unreleasedFiles,
  unreleasedShown,
  withoutUnreleased,
} from "./scripts/build/unreleased.ts";

const root = import.meta.dirname;
const base = basePath(process.env.SITE_URL);

/**
 * In development, gives each page the head the prerender step would write
 * (title, theme colour, favicon, share tags), so pages look as they will.
 */
function developmentHead(): Plugin {
  return {
    name: "brs-development-head",
    apply: "serve",
    async transformIndexHtml(html, context) {
      // Through the server, so they see the same games as the browser does.
      const load = context.server!.ssrLoadModule;
      const { resolvePage } = (await load(
        "/src/games/catalog.ts",
      )) as typeof import("./src/games/catalog.ts");
      const { headFor, renderHead } = (await load(
        "/src/platform/head.ts",
      )) as typeof import("./src/platform/head.ts");

      const url = new URL(context.originalUrl ?? "/", "http://localhost");
      const path = url.pathname.startsWith(base)
        ? url.pathname.slice(base.length)
        : "";
      const page = resolvePage(path);
      return html
        .replace("<!--app-head-->", renderHead(page, base, undefined))
        .replace(
          '<html lang="en-ZA">',
          `<html lang="en-ZA" data-game="${headFor(page).gameId ?? "studio"}">`,
        );
    },
  };
}

/**
 * Makes `vite preview` answer like GitHub Pages: an address with no file
 * behind it gets the prerendered 404.html, with a 404 status, instead of the
 * home page.
 */
function pagesLikePreview(): Plugin {
  return {
    name: "brs-pages-like-preview",
    configurePreviewServer(server) {
      const outDir = resolve(server.config.root, server.config.build.outDir);
      server.middlewares.use((request, response, next) => {
        const pathname = decodeURIComponent(
          new URL(request.url ?? "/", "http://localhost").pathname,
        );
        if (!pathname.startsWith(base)) return next();
        const file = join(outDir, pathname.slice(base.length));
        const served =
          existsSync(file) &&
          (statSync(file).isFile() || existsSync(join(file, "index.html")));
        if (served) return next();
        response.statusCode = 404;
        response.setHeader("Content-Type", "text/html; charset=utf-8");
        response.end(readFileSync(join(outDir, "404.html")));
      });
    },
  };
}

export default defineConfig(({ mode }) => {
  const shown = unreleasedShown(mode, root);
  return {
    base,
    define: { __SHOW_UNRELEASED__: JSON.stringify(shown) },
    plugins: [
      react(),
      developmentHead(),
      pagesLikePreview(),
      shown ? unreleasedFiles(root, base) : withoutUnreleased(root),
    ],
    server: { host: "127.0.0.1", port: 5173, strictPort: true },
    preview: {
      host: "127.0.0.1",
      port: shown ? 4174 : 4173,
      strictPort: true,
    },
    build: {
      outDir: outputFolder(shown),
      emptyOutDir: true,
      target: "es2022",
      manifest: true,
      // Off: the source carries notes on the game's internal documents.
      sourcemap: false,
      assetsInlineLimit: 0,
    },
  };
});
