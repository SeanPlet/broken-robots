import type { Page } from "../games/catalog.ts";

/**
 * Shown only while a page's code is still on its way (never as a delay of
 * its own). It matches the boot screen the prerender step puts in the HTML,
 * so the hand-over is seamless.
 */
export function PageLoading({ page }: { page: Page }) {
  return (
    <div className="page-loading" role="status" data-game={page.game?.id}>
      <span className="page-loading-mark" aria-hidden="true" />
      <span className="page-loading-label">
        {page.game ? `Opening ${page.game.name}…` : "Loading…"}
      </span>
    </div>
  );
}
