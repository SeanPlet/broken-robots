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
        There&rsquo;s no date yet. All eight areas are in the game, and
        it&rsquo;s now being tested and polished. News will go up on the Discord
        first.
      </p>
    ),
  },
  {
    question: "What will it cost, and are there ads?",
    answer: (
      <>
        <p>
          The Steam price hasn&rsquo;t been decided yet. The Steam version
          won&rsquo;t have ads or anything to buy inside the game.
        </p>
        <p>
          On phones and tablets the plan is to make it free to play. You&rsquo;d
          only see a video ad if you chose to watch one, and you could pay once
          to remove them. Anything else for sale would only change how things
          look, so you couldn&rsquo;t pay to throw further. None of this is in
          the game yet.
        </p>
      </>
    ),
  },
  {
    question: "Is it difficult?",
    answer: (
      <p>
        It doesn&rsquo;t have to be. Turn on Relaxed Fetch and the game will
        steer, jump and use Zoomies for you, and you can take over whenever you
        like. You can also make the text larger, reduce motion and change the
        controls.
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
        note="Memory and disk space will be added once they&rsquo;ve been measured on real computers. Phone and tablet requirements will follow."
      />
    ),
  },
  {
    question: "Which languages will it be in?",
    answer: (
      <p>
        English first. {languages.slice(1, -1).join(", ")} and{" "}
        {languages.at(-1)} are already translated, but still need to be checked
        by people who speak them.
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
        <Heading id="get-heading" title="Where to get it">
          Go Fetch! is still in development, so there&rsquo;s no store page yet.
          A link will be added here as soon as there is one.
        </Heading>

        <PlatformBadges
          platforms={game.platforms}
          links={game.storeLinks}
          detailed
        />
        <div className="gf-actions gf-get-actions">
          <DiscordLink className="gf-button">
            Get updates on Discord
          </DiscordLink>
        </div>

        <h3>Questions</h3>
        <Faq questions={questions} />
      </div>
    </section>
  );
}
