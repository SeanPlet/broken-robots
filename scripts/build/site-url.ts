// The public address of the site, shared by the Vite config, the prerender
// step and the unit tests. Node runs this file directly (type stripping), so
// it uses only erasable TypeScript.

/** The validated public URL with a trailing slash, or undefined when unset. */
export function siteUrl(value: string | undefined): URL | undefined {
  if (!value?.trim()) return undefined;
  const url = new URL(value.trim());
  if (
    !["http:", "https:"].includes(url.protocol) ||
    url.username ||
    url.password ||
    url.search ||
    url.hash
  ) {
    throw new Error(
      "SITE_URL must be the public site URL without credentials, a query or a fragment.",
    );
  }
  url.pathname = url.pathname.replace(/\/+$/, "") + "/";
  return url;
}

/** The path the site is served below, always starting and ending with "/". */
export function basePath(value: string | undefined): string {
  return siteUrl(value)?.pathname ?? "/";
}
