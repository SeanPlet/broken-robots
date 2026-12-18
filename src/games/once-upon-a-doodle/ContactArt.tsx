import envelope from "./assets/ui/ending-page.webp";
import mascot from "./assets/ui/mascot.webp";
import "./contact-art.css";

/**
 * Beside the studio's contact details: the game's sealed envelope, and its
 * pencil mascot carrying a letter (the last frames of its sprite sheet).
 */
export function ContactArt() {
  return (
    <div className="doodle-contact-art" aria-hidden="true">
      <img
        className="doodle-contact-envelope"
        src={envelope}
        alt=""
        width="220"
        height="170"
        loading="lazy"
      />
      <span
        className="doodle-contact-mascot"
        style={{ backgroundImage: `url(${mascot})` }}
      />
    </div>
  );
}
