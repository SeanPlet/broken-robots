import { useEffect, useMemo } from "react";
import { movedSection, resolvePage } from "../games/catalog.ts";
import { MotionProvider } from "../platform/motion.tsx";
import { href, navigate, useRelativePath } from "../platform/router.tsx";
import { Stage } from "./Stage.tsx";

export function App() {
  const path = useRelativePath();
  const page = useMemo(() => resolvePage(path), [path]);

  // Old links to sections that have moved off the home page. Built pages do
  // this before anything paints (see homeRedirect in platform/head.ts); this
  // covers the development server and addresses edited by hand.
  useEffect(() => {
    if (page.kind !== "home") return;
    function follow() {
      const target = movedSection(window.location.hash);
      if (target) navigate(href(target), { replace: true });
    }
    follow();
    window.addEventListener("hashchange", follow);
    return () => window.removeEventListener("hashchange", follow);
  }, [page]);

  return (
    <MotionProvider>
      <Stage page={page} />
    </MotionProvider>
  );
}
