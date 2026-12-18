import {
  Suspense,
  use,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import type { Page } from "../games/catalog.ts";
import { loadGameModule } from "../games/registry.ts";
import { applyHead } from "../platform/apply-head.ts";
import { useMotion } from "../platform/motion.tsx";
import { arrive, focusArrival } from "../platform/router.tsx";
import { loadTransition } from "../platform/transitions/index.ts";
import { planStageChange } from "../platform/transitions/plan.ts";
import type { TransitionComponent } from "../platform/transitions/types.ts";
import { LoadErrorBoundary } from "./LoadErrorBoundary.tsx";
import { PageLoading } from "./PageLoading.tsx";
import { SitePage } from "./SitePage.tsx";

interface Journey {
  Transition: TransitionComponent;
  phase: "cover" | "reveal";
}

export const pageKey = (page: Page) => `${page.kind}:${page.game?.id ?? ""}`;

/**
 * Shows the page for the current route. Moving to another page plays the
 * destination's transition (a storybook page turn into Once Upon a Doodle):
 * the page, its theme and its head change while the transition covers the
 * screen, so the visitor never sees a half-loaded page.
 */
export function Stage({ page }: { page: Page }) {
  // Paused animations get the same quiet version as reduced motion.
  const { still } = useMotion();
  const [shown, setShown] = useState(page);
  const [journey, setJourney] = useState<Journey | null>(null);
  const wanted = useRef(page);
  const shownKey = useRef<string | null>(null);
  const focusPending = useRef(false);
  wanted.current = page;

  // The theme and head follow what is on screen, not the address bar.
  useLayoutEffect(() => {
    applyHead(shown);
    shownKey.current = pageKey(shown);
  }, [shown]);

  useEffect(() => {
    const change = planStageChange(shownKey.current, {
      key: pageKey(page),
      transition: page.game?.theme.transition ?? "fade",
    });
    if (change.kind !== "transition") return;
    let cancelled = false;
    // Start fetching the destination while the transition loads and plays.
    if (page.game) loadGameModule(page.game).catch(() => undefined);
    loadTransition(change.transition)
      .then((Transition) => {
        if (!cancelled) setJourney({ Transition, phase: "cover" });
      })
      .catch(() => {
        if (cancelled) return;
        setShown(wanted.current);
        arrive();
      });
    return () => {
      cancelled = true;
    };
  }, [page]);

  const onCovered = useCallback(() => {
    const target = wanted.current;
    const module = target.game
      ? loadGameModule(target.game)
      : Promise.resolve();
    module
      .catch(() => undefined)
      .then(() => {
        setShown(target);
        setJourney((current) => current && { ...current, phase: "reveal" });
        focusPending.current = true;
        // After React has put the new page in place.
        requestAnimationFrame(() => arrive({ focus: false }));
      });
  }, []);
  const onRevealed = useCallback(() => setJourney(null), []);

  // The stage is inert until the page has been revealed, so focus waits for that.
  useEffect(() => {
    if (journey || !focusPending.current) return;
    focusPending.current = false;
    focusArrival();
  }, [journey]);

  // An address with a #section: the browser scrolls a prerendered page there
  // itself, but focus (and, in development, the scroll) can only follow once
  // the page is laid out. A visitor who has started moving is left alone.
  useEffect(() => {
    if (!window.location.hash) return;
    if (document.readyState === "complete") {
      arrive();
      return;
    }
    let moved = false;
    const intent = () => {
      moved = true;
    };
    const settle = () => {
      if (!moved) arrive();
    };
    const events = ["wheel", "touchstart", "keydown", "pointerdown"];
    for (const name of events)
      window.addEventListener(name, intent, { passive: true });
    window.addEventListener("load", settle, { once: true });
    return () => {
      for (const name of events) window.removeEventListener(name, intent);
      window.removeEventListener("load", settle);
    };
  }, []);

  return (
    <>
      <div className="stage" inert={journey ? true : undefined}>
        <LoadErrorBoundary key={pageKey(shown)}>
          <Suspense fallback={<PageLoading page={shown} />}>
            <ShownPage page={shown} />
          </Suspense>
        </LoadErrorBoundary>
      </div>
      {journey && (
        <journey.Transition
          phase={journey.phase}
          reducedMotion={still}
          onCovered={onCovered}
          onRevealed={onRevealed}
        />
      )}
    </>
  );
}

function ShownPage({ page }: { page: Page }) {
  const module = page.game ? use(loadGameModule(page.game)) : null;
  return <SitePage page={page} module={module} />;
}
