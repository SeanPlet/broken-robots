import { useEffect, useRef, useState } from "react";
import { prefersSavedData, useMotion } from "../platform/motion.tsx";
import { useInView } from "../platform/use-in-view.ts";

export interface VideoSource {
  src: string;
  type: string;
}

export const av1 = 'video/webm; codecs="av01.0.08M.08"';
export const h264 = 'video/mp4; codecs="avc1.640028"';

/**
 * Muted, looping game footage that plays only while it is on screen and
 * motion is allowed, and loads nothing until it is first needed.
 */
export function LoopVideo({
  sources,
  poster,
  label,
  className = "",
  width,
  height,
  eager = false,
  playing = true,
  onPlaying,
}: {
  sources: readonly VideoSource[];
  /** What it shows until it plays. */
  poster?: string;
  /** What happens in it. Without one it is only decoration. */
  label?: string;
  className?: string;
  width: number;
  height: number;
  eager?: boolean;
  /** False holds it on its frame, e.g. while another picture is in front. */
  playing?: boolean;
  onPlaying?: () => void;
}) {
  const { still } = useMotion();
  const video = useRef<HTMLVideoElement>(null);
  const [frame, inView] = useInView<HTMLDivElement>({
    rootMargin: "200px 0px",
  });
  const [wanted, setWanted] = useState(false);

  useEffect(() => {
    // Nothing is fetched for somebody who will only see the still picture.
    if (inView && playing && !still && !prefersSavedData()) setWanted(true);
  }, [inView, playing, still]);

  useEffect(() => {
    const element = video.current;
    if (!element || !wanted) return;
    element.muted = true;
    if (inView && playing && !still) element.play().catch(() => undefined);
    else element.pause();
  }, [wanted, inView, playing, still]);

  return (
    <div ref={frame} className={`loop-video ${className}`}>
      <video
        ref={video}
        muted
        loop
        playsInline
        preload={eager || wanted ? "auto" : "none"}
        poster={poster}
        width={width}
        height={height}
        aria-label={label}
        aria-hidden={label ? undefined : true}
        onPlaying={onPlaying}
        disablePictureInPicture
      >
        {(eager || wanted) &&
          sources.map((source) => (
            <source key={source.src} src={source.src} type={source.type} />
          ))}
      </video>
    </div>
  );
}
