import { headFor } from "./head.ts";
import type { Page } from "../games/catalog.ts";

// Keeps the document head in step with the page on screen when the visitor
// moves between pages without a reload. The first page's head is written by
// the prerender step, so crawlers and share previews never need JavaScript.

const base = import.meta.env.BASE_URL;

function meta(selector: string, attribute: string, value: string) {
  const element = document.head.querySelector<HTMLMetaElement>(selector);
  if (element) element.setAttribute(attribute, value);
}

export function applyHead(page: Page) {
  const head = headFor(page);
  document.title = head.title;
  meta('meta[name="description"]', "content", head.description);
  meta('meta[name="theme-color"]', "content", head.themeColor);
  meta('meta[name="color-scheme"]', "content", head.colorScheme);
  meta('meta[property="og:title"]', "content", head.shareTitle);
  meta('meta[property="og:description"]', "content", head.description);
  meta('meta[name="twitter:title"]', "content", head.shareTitle);
  meta('meta[name="twitter:description"]', "content", head.description);
  const icon = document.head.querySelector<HTMLLinkElement>('link[rel="icon"]');
  if (icon) icon.href = base + head.favicon;
  const canonical = document.head.querySelector<HTMLLinkElement>(
    'link[rel="canonical"]',
  );
  if (canonical) {
    const site = new URL(canonical.href);
    const root = site.href.slice(0, site.href.length - site.pathname.length);
    canonical.href = root + base + head.path;
    meta('meta[property="og:url"]', "content", canonical.href);
  }
  document.documentElement.dataset.game = head.gameId ?? "studio";
  document.documentElement.style.colorScheme = head.colorScheme;
}
