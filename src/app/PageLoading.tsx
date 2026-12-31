import type { Page } from "../games/catalog.ts";

/**
 * Shown only while a page's code is still on its way (never as a delay of
 * its own).
 */
export function PageLoading({ page }: { page: Page }) {
  return (
    <div className="page-loading" role="status">
      <span className="page-loading-mark" aria-hidden="true" />
      <span className="page-loading-label">
        {page.game ? `Opening ${page.game.name}…` : "Loading…"}
      </span>
    </div>
  );
}
