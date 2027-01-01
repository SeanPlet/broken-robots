import { Reveal } from "../../../components/Reveal.tsx";
import { AnimalPicture, Heading, Rim } from "../kit.tsx";
import "./friends.css";

/** The ways to play together. */
export function Friends() {
  return (
    <section
      id="friends"
      className="hk-section hk-friends"
      data-ground="hot"
      aria-labelledby="friends-heading"
    >
      <Rim flip />
      <div className="hk-inner">
        <Heading id="friends-heading" title="Play with friends">
          A match is always four players. If you don&rsquo;t have enough friends
          around, the computer plays the rest.
        </Heading>
        <ul className="hk-ways">
          <Reveal as="li" className="hk-panel">
            <div className="hk-way-picture" aria-hidden="true">
              <AnimalPicture animal="ox" outfit={1} />
              <AnimalPicture animal="frog" outfit={2} />
              <AnimalPicture animal="bunny" outfit={2} />
              <AnimalPicture animal="penguin" outfit={1} />
            </div>
            <h3>1v1v1v1</h3>
            <p>
              Everyone for themselves. Trust nobody, and hide your last card.
            </p>
          </Reveal>
          <Reveal as="li" className="hk-panel" delay={80}>
            <div className="hk-way-picture" aria-hidden="true">
              <span>
                <AnimalPicture animal="duck" outfit={3} />
                <AnimalPicture animal="pig" outfit={1} />
              </span>
              <b>2v2</b>
              <span>
                <AnimalPicture animal="croc" outfit={2} />
                <AnimalPicture animal="elephant" outfit={1} />
              </span>
            </div>
            <h3>2v2</h3>
            <p>
              Your partner sits across the table and you can see each
              other&rsquo;s cards. When one of you runs out, you both win.
            </p>
          </Reveal>
          <Reveal as="li" className="hk-panel" delay={160}>
            <div className="hk-way-picture hk-code" aria-hidden="true">
              {["H", "K", "N", "B"].map((letter) => (
                <b key={letter}>{letter}</b>
              ))}
            </div>
            <h3>Invite them with a code</h3>
            <p>
              Start a party online and you get four letters. Your friends type
              them in, and they&rsquo;re at your table.
            </p>
          </Reveal>
        </ul>
      </div>
    </section>
  );
}
