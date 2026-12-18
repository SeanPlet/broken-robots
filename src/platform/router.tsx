import {
  createContext,
  useContext,
  useSyncExternalStore,
  type AnchorHTMLAttributes,
  type MouseEvent,
} from "react";

// A small history router: the site has a handful of routes, so this replaces
// a routing library. Paths are relative to Vite's base (the site may live
// below a repository path).

const base = import.meta.env.BASE_URL;
const listeners = new Set<() => void>();

function notify() {
  for (const listener of listeners) listener();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener("popstate", notify);
  return () => {
    listeners.delete(listener);
    if (!listeners.size) window.removeEventListener("popstate", notify);
  };
}

/** The current path below the site base, e.g. "" or "once-upon-a-doodle/". */
export function relativePath(pathname = window.location.pathname) {
  return pathname.startsWith(base)
    ? pathname.slice(base.length)
    : pathname.replace(/^\/+/, "");
}

/**
 * The path the page was prerendered for. While hydrating, React renders with
 * this so the browser's first render matches the HTML it was sent.
 */
export const ServerPath = createContext<string | null>(null);

export function useRelativePath() {
  const serverPath = useContext(ServerPath);
  return useSyncExternalStore(
    subscribe,
    () => relativePath(),
    () => serverPath ?? relativePath(),
  );
}

/** The full URL path for a route below the base. */
export function href(route: string, hash?: string) {
  return base + route + (hash ? `#${hash}` : "");
}

function reducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/** Follows an internal link without reloading the page. */
export function navigate(to: string, { replace = false } = {}) {
  const url = new URL(to, window.location.href);
  if (url.origin !== window.location.origin) {
    window.location.assign(url.href);
    return;
  }
  const samePage = url.pathname === window.location.pathname;
  if (!samePage) {
    // Remember where the visitor was, so Back returns them there.
    window.history.replaceState(
      { ...window.history.state, scrollY: window.scrollY },
      "",
    );
  }
  if (replace) window.history.replaceState(null, "", url);
  else window.history.pushState(null, "", url);
  if (!samePage) {
    // The stage scrolls once the new page is on screen (see arrive).
    notify();
  } else if (url.hash) {
    scrollToHash(url.hash);
  } else {
    window.scrollTo({
      top: 0,
      behavior: reducedMotion() ? "instant" : "smooth",
    });
  }
}

/**
 * Called by the stage when a page has just appeared: goes to the address's
 * #section, back to where the visitor was (after Back), or to the top. With
 * `focus: false` it only scrolls: the stage focuses once a page transition
 * has finished (see focusArrival).
 */
export function arrive({ focus = true } = {}) {
  const saved = (window.history.state as { scrollY?: number } | null)?.scrollY;
  if (window.location.hash) {
    scrollToHash(window.location.hash, { instant: true, focus });
    return;
  }
  window.scrollTo({
    top: typeof saved === "number" ? saved : 0,
    behavior: "instant",
  });
  if (focus) focusArrival();
}

/**
 * Moves keyboard and screen reader focus to where the visitor arrived, without
 * scrolling: the address's #section, or else the page's main content.
 */
export function focusArrival() {
  const target =
    hashTarget(window.location.hash) ?? document.getElementById("main");
  if (target) focusSoon(target);
}

function hashTarget(hash: string) {
  const id = decodeURIComponent(hash.replace(/^#/, ""));
  const target = id ? document.getElementById(id) : null;
  if (target && !target.hasAttribute("tabindex"))
    target.setAttribute("tabindex", "-1");
  return target;
}

/**
 * Focuses without scrolling. A page that has only just been put in place may
 * not take focus yet (the browser has not laid it out), so this tries again
 * over the next few frames.
 */
function focusSoon(element: HTMLElement, frames = 20) {
  element.focus({ preventScroll: true });
  if (document.activeElement === element || frames <= 0) return;
  requestAnimationFrame(() => {
    if (element.isConnected) focusSoon(element, frames - 1);
  });
}

/** Scrolls to an anchor once it exists (a lazily loaded section may be on its way). */
export function scrollToHash(
  hash: string,
  { attempts = 40, instant = false, focus = true } = {},
) {
  const target = hashTarget(hash);
  if (target) {
    target.scrollIntoView({
      behavior: instant || reducedMotion() ? "instant" : "smooth",
    });
    if (focus) focusSoon(target);
  } else if (hash.length > 1 && attempts > 0) {
    window.setTimeout(
      () => scrollToHash(hash, { attempts: attempts - 1, instant, focus }),
      50,
    );
  }
}

type LinkProps = AnchorHTMLAttributes<HTMLAnchorElement> & { to: string };

/** An internal link: a real <a href>, followed without reloading the page. */
export function Link({ to, onClick, ...props }: LinkProps) {
  function follow(event: MouseEvent<HTMLAnchorElement>) {
    onClick?.(event);
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey ||
      props.target ||
      props.download !== undefined
    )
      return;
    event.preventDefault();
    navigate(to);
  }
  return <a href={to} onClick={follow} {...props} />;
}
