import { useEffect, useState } from "react";
import { prefersSavedData } from "../platform/motion.tsx";

export interface Picture {
  src: string;
  srcSet?: string;
  sizes?: string;
}

// Kept, so that a picture which is ready stays ready to draw.
const ready = new Map<
  string,
  { image: HTMLImageElement; done: Promise<void> }
>();

/** Fetches a picture as an <img> with the same attributes would. */
function load({ src, srcSet = "", sizes = "" }: Picture): Promise<void> {
  const known = ready.get(src);
  if (known) return known.done;
  const image = new Image();
  image.sizes = sizes;
  image.srcset = srcSet;
  image.src = src;
  // One that fails is shown all the same, and is tried again the next time.
  const done = image.decode().catch(() => void ready.delete(src));
  ready.set(src, { image, done });
  return done;
}

/**
 * For a picture that gives its place to another when something is pressed.
 * Says which one to show: the one before, until the new one can be drawn, so
 * that there is never a gap between the two. The ones that may be next are
 * fetched once it is `near` the screen.
 */
export function usePictureSwap<Key extends string>(
  wanted: Key,
  picture: (key: Key) => Picture,
  next: readonly Key[],
  near: boolean,
): Key {
  const [shown, setShown] = useState(wanted);

  useEffect(() => {
    if (wanted === shown) return;
    let current = true;
    void load(picture(wanted)).then(() => {
      if (current) setShown(wanted);
    });
    return () => {
      current = false;
    };
  }, [wanted, shown]);

  const soon = next.join(" ");
  useEffect(() => {
    if (near && !prefersSavedData())
      for (const key of next) void load(picture(key));
  }, [near, soon]);

  return shown;
}
