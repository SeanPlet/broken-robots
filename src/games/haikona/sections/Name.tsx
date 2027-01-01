import { CardPicture, Rim } from "../kit.tsx";
import "./name.css";

/** What the name means, as the game's own menu explains it. */
export function Name() {
  return (
    <section
      id="name"
      className="hk-section hk-name"
      data-ground="sun"
      aria-labelledby="name-heading"
    >
      <Rim />
      <div className="hk-inner hk-name-inner">
        <div className="hk-name-cards" aria-hidden="true">
          <CardPicture name="card-plus4-any" />
          <CardPicture name="card-no-any" />
        </div>
        <div>
          <h2 id="name-heading">What does Haikona mean?</h2>
          <p className="hk-name-say">
            You say it <strong>high-KOH-nah</strong>, and it means{" "}
            <strong>&ldquo;No way! Not a chance!&rdquo;</strong>
          </p>
          <p>
            It comes from isiZulu, <em lang="zu">hhayi khona</em>, and all over
            South Africa it&rsquo;s what you shout when you are just not having
            it. Like when a +4 lands on you, or a giant ball is rolling your
            way.
          </p>
        </div>
      </div>
    </section>
  );
}
