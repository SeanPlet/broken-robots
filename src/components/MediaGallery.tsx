import {
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import type { VideoSource } from "./LoopVideo.tsx";

/** A picture, or a clip shown by its poster until it is opened. */
export interface GalleryItem {
  name: string;
  /** What it shows. Also its caption when it is open. */
  alt: string;
  small: string;
  large: string;
  smallWidth: number;
  largeWidth: number;
  width: number;
  height: number;
  /** Footage played (with controls) in the larger view. */
  video?: readonly VideoSource[];
  /** A word on the picture, e.g. "Concept art". Required for anything that
      was not recorded in the game itself. */
  tag?: string;
}

/**
 * Pictures and clips in a grid. Each opens larger in a dialog that the
 * keyboard, the buttons or a swipe can page through, and closing it gives
 * focus back. Games dress it with their own classes and icons.
 */
export function MediaGallery({
  items,
  shown = items.length,
  sizes,
  label,
  icons,
  className = "",
  frameClassName = "",
  buttonClassName = "site-button",
}: {
  items: readonly GalleryItem[];
  /** How many are in the grid. The larger view always has all of them. */
  shown?: number;
  sizes: string;
  /** Names the larger view for assistive technology. */
  label: string;
  icons: { left: ReactNode; right: ReactNode; close: ReactNode };
  className?: string;
  /** The frame round each picture, in the grid and larger. */
  frameClassName?: string;
  buttonClassName?: string;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const opener = useRef<HTMLButtonElement | null>(null);
  const swipe = useRef<number | null>(null);
  const [open, setOpen] = useState<number | null>(null);

  useEffect(() => {
    const element = dialog.current;
    if (!element) return;
    if (open !== null && !element.open) {
      element.showModal();
      element.querySelector<HTMLButtonElement>("[data-close]")?.focus();
    }
    if (open === null && element.open) element.close();
  }, [open]);

  function page(step: number) {
    setOpen((index) =>
      index === null ? index : (index + step + items.length) % items.length,
    );
  }

  function keys(event: KeyboardEvent) {
    // Arrow keys belong to the player while it has focus.
    if (event.target instanceof HTMLVideoElement) return;
    if (event.key === "ArrowRight") page(1);
    else if (event.key === "ArrowLeft") page(-1);
    else return;
    event.preventDefault();
  }

  const current = open === null ? null : items[open];
  return (
    <>
      <ul className={`gallery ${className}`}>
        {items.slice(0, shown).map((item, index) => (
          <li key={item.name}>
            <button
              type="button"
              className={`gallery-item ${frameClassName}`}
              data-video={item.video ? "" : undefined}
              onClick={(event) => {
                opener.current = event.currentTarget;
                setOpen(index);
              }}
            >
              <img
                src={item.small}
                srcSet={`${item.small} ${item.smallWidth}w, ${item.large} ${item.largeWidth}w`}
                sizes={sizes}
                width={item.width}
                height={item.height}
                alt={item.alt}
                loading="lazy"
                decoding="async"
              />
              {item.tag && <span className="gallery-tag">{item.tag}</span>}
              <span className="visually-hidden">
                {item.video ? "Watch the clip" : "Open larger"}
              </span>
            </button>
          </li>
        ))}
      </ul>
      {shown < items.length && (
        <button
          type="button"
          className={`gallery-more ${buttonClassName}`}
          onClick={(event) => {
            opener.current = event.currentTarget;
            setOpen(shown);
          }}
        >
          See {items.length - shown} more pictures
        </button>
      )}

      <dialog
        ref={dialog}
        className="gallery-dialog"
        aria-label={label}
        onClose={() => {
          setOpen(null);
          opener.current?.focus();
        }}
        onKeyDown={keys}
        onClick={(event) => {
          if (event.target === event.currentTarget) setOpen(null);
        }}
        onPointerDown={(event) => {
          swipe.current = event.pointerType === "touch" ? event.clientX : null;
        }}
        onPointerUp={(event) => {
          const from = swipe.current;
          swipe.current = null;
          if (from !== null && Math.abs(event.clientX - from) > 60)
            page(event.clientX < from ? 1 : -1);
        }}
      >
        {current && open !== null && (
          <figure className={`gallery-dialog-page ${frameClassName}`}>
            {current.video ? (
              <video
                key={current.name}
                controls
                autoPlay
                muted
                loop
                playsInline
                poster={current.large}
                width={current.width}
                height={current.height}
                aria-label={current.alt}
              >
                {current.video.map((source) => (
                  <source
                    key={source.src}
                    src={source.src}
                    type={source.type}
                  />
                ))}
              </video>
            ) : (
              <img
                src={current.large}
                width={current.width}
                height={current.height}
                alt={current.alt}
              />
            )}
            <figcaption>
              <span>
                {current.tag && <strong>{current.tag}. </strong>}
                {current.alt}
              </span>
              <span className="gallery-dialog-count">
                {open + 1} of {items.length}
              </span>
            </figcaption>
          </figure>
        )}
        <div className="gallery-dialog-controls">
          <button
            type="button"
            className={buttonClassName}
            onClick={() => page(-1)}
          >
            {icons.left}
            <span className="visually-hidden">Previous picture</span>
          </button>
          <button
            type="button"
            className={buttonClassName}
            onClick={() => page(1)}
          >
            {icons.right}
            <span className="visually-hidden">Next picture</span>
          </button>
          <button
            type="button"
            className={buttonClassName}
            data-kind="wood"
            onClick={() => setOpen(null)}
            data-close
          >
            {icons.close}
            Close
          </button>
        </div>
      </dialog>
    </>
  );
}
