// Broken Robot Studios: who the studio is, the same on every page and every game.
// Node-safe data (no asset imports), shared with the build scripts.

export interface SocialLink {
  label: string;
  url: string;
}

/** The studio's community: a permanent invitation supplied by the owner. */
const discord = "https://discord.gg/Djedac2bMb";

/**
 * Visitor counting, off until the owner has chosen a service and opened an
 * account. Only one that sets no cookies and follows nobody belongs here,
 * for example Cloudflare Web Analytics, Plausible or GoatCounter:
 *
 *   { name: "Plausible", policy: "https://plausible.io/privacy",
 *     script: "https://plausible.io/js/script.js",
 *     attributes: { "data-domain": "brokenrobotstudio.co.za" } }
 *
 * The privacy page changes what it says by itself.
 */
export interface Analytics {
  name: string;
  policy: string;
  script: string;
  attributes: Record<string, string>;
}
export const analytics = null as Analytics | null;

export const studio = {
  name: "Broken Robot Studios",
  /** The name as it is drawn on the logo. */
  logoName: "Broken Robot",
  email: "hello@brokenrobotstudio.co.za",
  country: "South Africa",
  description:
    "Broken Robot Studios is an independent game studio in South Africa: one developer making warm, playful games with a lot of heart.",
  discord,
  /** Public profiles the owner has confirmed. Never add a guessed one. */
  socials: [{ label: "Discord", url: discord }] as SocialLink[],
  /** The peach the studio's robot is painted on (browser chrome, light). */
  themeColor: "#fddfc0",
  /** The studio's own favicon and share image, below the site root. */
  favicon: "favicon.png",
  logo: "studio/broken-robot-studios-logo.png",
} as const;
