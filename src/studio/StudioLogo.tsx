import logo240 from "./assets/studio-logo-240.webp";
import logo480 from "./assets/studio-logo-480.webp";
import logo960 from "./assets/studio-logo-960.webp";

/**
 * The studio's logo, a white drawing. Light pages turn it dark with
 * --site-logo-filter (see app/shell.css).
 */
export function StudioLogo({
  sizes,
  large = false,
}: {
  sizes: string;
  large?: boolean;
}) {
  return (
    <img
      className="studio-logo-image"
      src={large ? logo480 : logo240}
      srcSet={
        large
          ? `${logo480} 480w, ${logo960} 960w`
          : `${logo240} 240w, ${logo480} 480w`
      }
      sizes={sizes}
      alt=""
      width="240"
      height="112"
      loading={large ? "lazy" : undefined}
      decoding="async"
    />
  );
}
