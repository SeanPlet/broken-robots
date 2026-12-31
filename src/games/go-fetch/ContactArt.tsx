import corgi from "./media/looks/look-07-560.webp";
import "./contact-art.css";

/** A corgi in a party hat, looking over the top of the contact card. */
export function ContactArt() {
  return (
    <div className="gf-contact-art" aria-hidden="true">
      <img
        src={corgi}
        alt=""
        width="560"
        height="687"
        loading="lazy"
        decoding="async"
      />
    </div>
  );
}
