import type { Page } from "../games/catalog.ts";
import { StudioFooter } from "../studio/StudioFooter.tsx";
import { StudioNav } from "../studio/StudioNav.tsx";
import { StudioSection } from "../studio/StudioSection.tsx";
import type { PageModule } from "./page-module.ts";

/**
 * Every page has the same frame: the studio's navigation, the page itself,
 * then the studio and its contact details, then the footer. The page's module
 * fills the middle, and a game lends its look to the frame through its theme.
 * The home page tells the studio's story itself, so there the frame only adds
 * how to get in touch.
 */
export function SitePage({ page, module }: { page: Page; module: PageModule }) {
  const Content = module.default;
  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <StudioNav page={page} navLinks={module.navLinks} />
      <main id="main" tabIndex={-1}>
        <Content />
      </main>
      <StudioSection
        about={page.kind !== "home"}
        game={page.game}
        ContactArt={module.ContactArt}
      />
      <StudioFooter page={page} />
    </>
  );
}
