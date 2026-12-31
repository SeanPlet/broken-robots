import { useEffect, useRef, useState, type ReactNode } from "react";
import { useMotion } from "../platform/motion.tsx";
import { useInView } from "../platform/use-in-view.ts";

/** Pixels a second: slow enough to read what goes by. */
const speed = 42;
/** How long it waits after somebody has moved it, in milliseconds. */
const patience = 2500;

/**
 * A row that is wider than the screen. It drifts along by itself and starts
 * again without a seam, and can be swiped, dragged, scrolled or moved with the
 * arrow keys. It waits while the pointer or the keyboard is on it. With motion
 * off it is an ordinary row to scroll.
 */
export function DriftRow({
  label,
  className = "",
  children,
}: {
  /** Names the row for assistive technology. */
  label: string;
  className?: string;
  /** One list. It is shown twice while it drifts, which hides the seam. */
  children: ReactNode;
}) {
  const { still } = useMotion();
  const row = useRef<HTMLDivElement>(null);
  const [view, inView] = useInView<HTMLDivElement>();
  const [twice, setTwice] = useState(false);
  const [dragging, setDragging] = useState(false);
  const moving = inView && !still && !dragging;

  useEffect(
    () => setTwice((now) => !still && (now || inView)),
    [still, inView],
  );

  // The mouse can take hold of the row; touch already scrolls it.
  useEffect(() => {
    const element = row.current;
    if (!element || !dragging) return;
    const move = (event: PointerEvent) => {
      element.scrollLeft = around(
        element,
        element.scrollLeft - event.movementX,
      );
    };
    const drop = () => setDragging(false);
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", drop);
    window.addEventListener("pointercancel", drop);
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", drop);
      window.removeEventListener("pointercancel", drop);
    };
  }, [dragging]);

  useEffect(() => {
    const element = row.current;
    if (!element || !moving || !twice) return;
    let request = 0;
    let last = performance.now();
    let wait = 0;
    const mouse = window.matchMedia("(hover: hover)");
    // Kept here because the browser rounds the row's own position.
    let at = element.scrollLeft;
    const touched = () => {
      wait = performance.now() + patience;
    };
    const frame = (now: number) => {
      request = requestAnimationFrame(frame);
      // A frame can be stamped a moment before `last` was read: never go back.
      const seconds = Math.max(0, Math.min(0.05, (now - last) / 1000));
      last = now;
      if (
        now < wait ||
        element.matches(":focus-visible") ||
        (mouse.matches && element.matches(":hover"))
      ) {
        at = element.scrollLeft;
        return;
      }
      at = around(element, at + speed * seconds);
      element.scrollLeft = at;
    };
    request = requestAnimationFrame(frame);
    element.addEventListener("wheel", touched, { passive: true });
    element.addEventListener("touchstart", touched, { passive: true });
    element.addEventListener("touchmove", touched, { passive: true });
    element.addEventListener("touchend", touched, { passive: true });
    return () => {
      cancelAnimationFrame(request);
      element.removeEventListener("wheel", touched);
      element.removeEventListener("touchstart", touched);
      element.removeEventListener("touchmove", touched);
      element.removeEventListener("touchend", touched);
    };
  }, [moving, twice]);

  return (
    <div ref={view} className={`drift-row ${className}`}>
      <div
        ref={row}
        className="drift-row-scroll"
        role="group"
        aria-label={label}
        // Wider than the screen, so the keyboard has to be able to move it.
        tabIndex={0}
        data-dragging={dragging || undefined}
        data-still={still || undefined}
        onDragStart={(event) => event.preventDefault()}
        onPointerDown={(event) => {
          if (event.pointerType === "mouse" && event.button === 0)
            setDragging(true);
        }}
      >
        {children}
        {twice && <div aria-hidden="true">{children}</div>}
      </div>
    </div>
  );
}

/** The same place in the first of the two lists, wherever it was moved to. */
function around(row: HTMLElement, left: number) {
  const copy = row.children[1] as HTMLElement | undefined;
  if (!copy) return left;
  const length = copy.offsetLeft - (row.children[0] as HTMLElement).offsetLeft;
  return length > 0 ? ((left % length) + length) % length : left;
}
