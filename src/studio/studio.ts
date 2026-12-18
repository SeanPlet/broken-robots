// Broken Robot Studios: who the studio is, the same on every page and every game.
// Node-safe data (no asset imports), shared with the build scripts.

export interface SocialLink {
  label: string;
  url: string;
}

export const studio = {
  name: "Broken Robot Studios",
  /** The name as it is drawn on the logo. */
  logoName: "Broken Robot",
  email: "hello@brokenrobotstudio.co.za",
  country: "South Africa",
  description:
    "Broken Robot Studios is an independent game studio in South Africa: one developer making warm, playful games with a lot of heart.",
  /**
   * Verified public profiles only. None are confirmed yet, so the site shows
   * none: add them here once they exist and the footer picks them up.
   */
  socials: [] as SocialLink[],
  /** The studio's own favicon and share image, below the site root. */
  favicon: "favicon.png",
  logo: "studio/broken-robot-studios-logo.png",
} as const;
