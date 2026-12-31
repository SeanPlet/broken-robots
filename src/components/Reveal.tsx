import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";
import { useMotion } from "../platform/motion.tsx";

/**
 * Lets its content settle into place the first time it is scrolled to. Only
 * what is still below the screen when the page comes alive waits; anything
 * already visible, or on a page without JavaScript or motion, simply is
 * there. How it settles is up to the page (`data-reveal` in its styles).
 */
export function Reveal({
  children,
  className = "",
  delay = 0,
  as: Tag = "div",
  style,
}: {
  children: ReactNode;
  className?: string;
  /** Milliseconds after the first of its neighbours. */
  delay?: number;
  as?: "div" | "li" | "article" | "figure" | "section" | "header";
  style?: CSSProperties;
}) {
  const { still } = useMotion();
  const ref = useRef<HTMLElement>(null);
  const [state, setState] = useState<"there" | "waiting" | "arriving">("there");

  useEffect(() => {
    const element = ref.current;
    if (!element || still || typeof IntersectionObserver === "undefined") {
      setState("there");
      return;
    }
    if (element.getBoundingClientRect().top < window.innerHeight) return;
    setState("waiting");
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        setState("arriving");
      },
      { rootMargin: "0px 0px -12% 0px" },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [still]);

  return (
    <Tag
      ref={ref as never}
      className={className || undefined}
      data-reveal={state}
      style={{ ...style, "--reveal-delay": `${delay}ms` } as CSSProperties}
    >
      {children}
    </Tag>
  );
}
