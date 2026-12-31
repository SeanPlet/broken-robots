import { DiscordLink } from "../../../components/DiscordLink.tsx";
import { Faq, type Question } from "../../../components/Faq.tsx";
import { PlatformBadges } from "../../../components/PlatformBadges.tsx";
import { SystemRequirements } from "../../../components/SystemRequirements.tsx";
import { languages } from "../data/facts.ts";
import { goFetch as game } from "../meta.ts";
import { Heading, Hill } from "../kit.tsx";
import "./get-the-game.css";

const questions: Question[] = [
  {
    question: "When is it out?",
    answer: (
      <p>
        There is no date yet. The whole road, from the backyard to the festival,
        can be played today, and it is being tested and polished. News goes to
        the Discord first.
      </p>
    ),
  },
  {
    question: "What will it cost, and are there ads?",
    answer: (
      <>
        <p>
          The Steam price hasn&rsquo;t been decided. That version has no ads,
          and nothing to buy inside the game.
        </p>
        <p>
          On phones and tablets the plan is free to play. A video would only
          ever play because you asked for one, and one purchase would switch
          them off for good. The rest of what is for sale would be looks, and
          none of it makes a throw go further. None of that is running yet.
        </p>
      </>
    ),
  },
  {
    question: "Is it difficult?",
    answer: (
      <p>
        Only if you want it to be. Relaxed Fetch steers, jumps and uses Zoomies
        for you, and you can take over at any moment. There is larger text and
        reduced motion too, and the controls can be changed.
      </p>
    ),
  },
  {
    question: "What will it run on?",
    answer: (
      <SystemRequirements
        requirements={[
          { part: "System", needs: "Windows 10 or 11, 64-bit" },
          { part: "Graphics", needs: "OpenGL 3.3 or newer" },
          { part: "Controls", needs: "Keyboard, mouse, controller or touch" },
          { part: "Internet", needs: "Not needed to play" },
        ]}
        note="Memory and disk space will be listed once they have been measured on real computers. The same goes for phones and tablets."
      />
    ),
  },
  {
    question: "Which languages will it be in?",
    answer: (
      <p>
        English first. {languages.slice(1, -1).join(", ")} and{" "}
        {languages.at(-1)} are written, and are waiting for people who speak
        them to check every line.
      </p>
    ),
  },
];

/**
 * Where the game is going, said honestly: Steam first and complete, phones
 * planned. Store links appear on the badges once they are in meta.ts.
 */
export function GetTheGame() {
  return (
    <section
      id="get"
      className="gf-section gf-get"
      data-ground="sky"
      aria-labelledby="get-heading"
    >
      <Hill flip />
      <div className="gf-inner">
        <Heading id="get-heading" title="Not out yet. Getting closer.">
          Go Fetch! is in development. There is no store page yet; when there
          is, the link will be right here.
        </Heading>

        <PlatformBadges
          platforms={game.platforms}
          links={game.storeLinks}
          detailed
        />
        <div className="gf-actions gf-get-actions">
          <DiscordLink className="gf-button">
            Hear about it on Discord
          </DiscordLink>
        </div>

        <h3>Good questions</h3>
        <Faq questions={questions} />
      </div>
    </section>
  );
}
