import {
  createContext,
  startTransition,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

// Motion on the site follows two switches: the visitor's system preference
// for reduced motion, and the site's own "pause motion" button (which stops
// looping video and decorative animation, as WCAG 2.2.2 asks).

const query = "(prefers-reduced-motion: reduce)";

interface Motion {
  /** True when nothing should move on its own. */
  still: boolean;
  reduced: boolean;
  paused: boolean;
  setPaused: (paused: boolean) => void;
}

const MotionContext = createContext<Motion>({
  still: false,
  reduced: false,
  paused: false,
  setPaused: () => {},
});

/** Also read by the inline script in index.html, before the page paints. */
export const storageKey = "brs-motion-paused";

export function MotionProvider({ children }: { children: ReactNode }) {
  const [reduced, setReduced] = useState(false);
  const [paused, setPausedState] = useState(false);
  // Both are read after hydration, because the prerendered HTML cannot know
  // them, and in transitions: an urgent change here, while the page's own
  // module is still arriving, would make React throw the prerendered page
  // away and show an empty one until it has.
  useEffect(() => {
    const preference = window.matchMedia(query);
    const read = () => startTransition(() => setReduced(preference.matches));
    read();
    preference.addEventListener("change", read);
    return () => preference.removeEventListener("change", read);
  }, []);
  useEffect(() => {
    try {
      if (window.localStorage.getItem(storageKey) === "true")
        startTransition(() => setPausedState(true));
    } catch {
      // Storage may be unavailable (private browsing); motion plays.
    }
  }, []);
  const value = useMemo(
    () => ({
      still: reduced || paused,
      reduced,
      paused,
      setPaused(next: boolean) {
        setPausedState(next);
        document.documentElement.toggleAttribute("data-motion-paused", next);
        try {
          window.localStorage.setItem(storageKey, String(next));
        } catch {
          // The choice still holds for this visit.
        }
      },
    }),
    [reduced, paused],
  );
  return <MotionContext value={value}>{children}</MotionContext>;
}

export function useMotion() {
  return useContext(MotionContext);
}

/** Whether the visitor asked to save data (some browsers report it). */
export function prefersSavedData() {
  const connection = (
    navigator as Navigator & { connection?: { saveData?: boolean } }
  ).connection;
  return Boolean(connection?.saveData);
}
