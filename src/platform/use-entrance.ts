import { useEffect, useState } from "react";
import { useMotion } from "./motion.tsx";
import { useInView } from "./use-in-view.ts";

/**
 * Whether a section's entrance should play: false until the page is live in
 * a browser that allows motion, then true once the section is in view. Until
 * then everything shows in its final state (as it does without JavaScript).
 */
export function useEntrance<T extends Element>(
  rootMargin = "0px 0px -15% 0px",
) {
  const { still } = useMotion();
  const [ready, setReady] = useState(false);
  const [ref, inView] = useInView<T>({ rootMargin, once: true });
  useEffect(() => {
    setReady(!still);
  }, [still]);
  return { ref, ready, playing: ready && inView };
}
