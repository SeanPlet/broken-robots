import { AnimalPicture } from "./kit.tsx";
import "./contact-art.css";

/** The lion in its party hat, looking over the top of the contact card. */
export function ContactArt() {
  return (
    <div className="hk-contact-art" aria-hidden="true">
      <AnimalPicture animal="lion" outfit={2} />
    </div>
  );
}
