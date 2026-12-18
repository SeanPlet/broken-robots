import type { Page } from "../games/catalog.ts";
import type { GameModule } from "../games/registry.ts";
import { NotFound } from "../studio/NotFound.tsx";
import { StudioFooter } from "../studio/StudioFooter.tsx";
import { StudioNav } from "../studio/StudioNav.tsx";
import { StudioSection } from "../studio/StudioSection.tsx";

/**
 * Every page has the same frame: the studio's navigation, the page itself,
 * then the studio and its contact details, then the footer. A game's module
 * fills the middle and lends its look to the frame through its theme.
 */
export function SitePage({
  page,
  module,
}: {
  page: Page;
  module: GameModule | null;
}) {
  const Experience = module?.default;
  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <StudioNav page={page} module={module} />
      <main id="main" tabIndex={-1}>
        {Experience && page.kind !== "not-found" ? (
          <Experience variant={page.kind} />
        ) : (
          <NotFound />
        )}
      </main>
      <StudioSection page={page} module={module} />
      <StudioFooter page={page} />
    </>
  );
}
