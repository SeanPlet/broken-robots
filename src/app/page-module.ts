import type { ComponentType } from "react";

/** A link the shared navigation shows while a page is on screen. */
export interface PageNavLink {
  /** The id of a section of the page. */
  section: string;
  label: string;
}

/** What a page's module (the home page, or a game's experience) provides. */
export interface PageModule {
  /** Everything between the navigation and the studio's own sections. */
  default: ComponentType;
  /** Sections the shared navigation links to, in order. */
  navLinks: PageNavLink[];
  /** Optional artwork the shared contact section shows in the page's style. */
  ContactArt?: ComponentType;
}
