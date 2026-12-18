import { useMemo } from "react";
import { resolvePage } from "../games/catalog.ts";
import { MotionProvider } from "../platform/motion.tsx";
import { useRelativePath } from "../platform/router.tsx";
import { Stage } from "./Stage.tsx";

export function App() {
  const path = useRelativePath();
  const page = useMemo(() => resolvePage(path), [path]);
  return (
    <MotionProvider>
      <Stage page={page} />
    </MotionProvider>
  );
}
