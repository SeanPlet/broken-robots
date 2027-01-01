import { DiscordLink } from "../../../components/DiscordLink.tsx";
import { Faq, type Question } from "../../../components/Faq.tsx";
import { LanguageList } from "../../../components/LanguageList.tsx";
import { PlatformBadges } from "../../../components/PlatformBadges.tsx";
import { isOut } from "../../platforms.ts";
import { languages } from "../data/languages.ts";
import { Heading, Rim } from "../kit.tsx";
import { haikona as game } from "../meta.ts";
import "./get-the-game.css";

const questions: Question[] = [
  {
    question: "Can I play on my own?",
    answer: (
      <p>
        Yes. The computer plays any seat that&rsquo;s empty, so you can start a
        match by yourself whenever you like.
      </p>
    ),
  },
  {
    question: "Is it all luck?",
    answer: (
      <p>
        You can&rsquo;t choose the cards you get, but you do choose when to play
        them and who to annoy. The minigames come down to how well you move and
        when you bump.
      </p>
    ),
  },
  {
    question: "How do I control it?",
    answer: (
      <p>
        On a computer, use the mouse, or the arrow keys or WASD with the space
        bar. On a phone or tablet, tap your cards, drag your thumb to move and
        tap the button to bump or jump.
      </p>
    ),
  },
];

/** The stores the game is on, its languages, and what people ask first. */
export function GetTheGame() {
  return (
    <section
      id="get"
      className="hk-section hk-get"
      data-ground="sea"
      aria-labelledby="get-heading"
    >
      <Rim />
      <div className="hk-inner">
        <Heading id="get-heading" title="Get the game">
          {isOut(game)
            ? "Haikona! is on Steam for PC, and on Google Play and Huawei AppGallery for phones and tablets."
            : "Haikona! is coming to Steam for PC, and to Google Play and Huawei AppGallery for phones and tablets."}
        </Heading>

        <PlatformBadges
          platforms={game.platforms}
          links={game.storeLinks}
          detailed
        />
        <div className="hk-get-actions">
          <DiscordLink className="hk-button">Join the Discord</DiscordLink>
        </div>

        <div className="hk-languages hk-panel">
          <h3>Play in {languages.length} languages</h3>
          <LanguageList languages={languages} />
        </div>

        <h3>Questions</h3>
        <Faq questions={questions} />
      </div>
    </section>
  );
}
