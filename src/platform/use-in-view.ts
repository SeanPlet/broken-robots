import { useEffect, useRef, useState } from "react";

/**
 * Whether an element is (nearly) on screen. Used to start media and
 * animations only when they can be seen, and to stop them afterwards.
 */
export function useInView<T extends Element>({
  rootMargin = "0px",
  once = false,
}: { rootMargin?: string; once?: boolean } = {}) {
  const ref = useRef<T>(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    if (typeof IntersectionObserver === "undefined") {
      setInView(true);
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        setInView(entry.isIntersecting);
        if (entry.isIntersecting && once) observer.disconnect();
      },
      { rootMargin },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [rootMargin, once]);
  return [ref, inView] as const;
}
