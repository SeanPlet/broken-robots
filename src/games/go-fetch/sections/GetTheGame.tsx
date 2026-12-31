import { DiscordLink } from "../../../components/DiscordLink.tsx";
import { Faq, type Question } from "../../../components/Faq.tsx";
import { PlatformBadges } from "../../../components/PlatformBadges.tsx";
import { SystemRequirements } from "../../../components/SystemRequirements.tsx";
import { LanguageList } from "../../../components/LanguageList.tsx";
import { isOut } from "../../platforms.ts";
import { languages } from "../data/languages.ts";
import { goFetch as game } from "../meta.ts";
import { Heading, Hill } from "../kit.tsx";
import "./get-the-game.css";

const questions: Question[] = [
  {
    question: "What does it cost, and are there ads?",
    answer: (
      <>
        <p>
          On Steam you pay once. There are no ads, and nothing to buy inside the
          game.
        </p>
        <p>
          On phones and tablets it&rsquo;s free to play. You only see a video ad
          if you choose to watch one, and you can pay once to remove them.
          Anything else for sale only changes how things look, so you
          can&rsquo;t pay to throw further.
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
    question: "What does it run on?",
    answer: (
      <SystemRequirements
        requirements={[
          {
            part: "System",
            needs:
              "Windows 10 or 11 (64-bit), Android phones and tablets, or Huawei phones and tablets",
          },
          { part: "Graphics", needs: "OpenGL 3.3 or newer on PC" },
          { part: "Controls", needs: "Keyboard, mouse, controller or touch" },
          { part: "Internet", needs: "Not needed to play" },
        ]}
      />
    ),
  },
];

/** The stores the game is on, its languages, and what people ask first. */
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
        <Heading id="get-heading" title="Get the game">
          {isOut(game)
            ? "Go Fetch! is on Steam for PC, and on Google Play and Huawei AppGallery for phones and tablets."
            : "Go Fetch! is coming to Steam for PC, and to Google Play and Huawei AppGallery for phones and tablets."}
        </Heading>

        <PlatformBadges
          platforms={game.platforms}
          links={game.storeLinks}
          detailed
        />
        <div className="gf-actions gf-get-actions">
          <DiscordLink className="gf-button">Join the Discord</DiscordLink>
        </div>

        <div className="gf-languages gf-panel">
          <h3>Play in {languages.length} languages</h3>
          <LanguageList languages={languages} />
        </div>

        <h3>Questions</h3>
        <Faq questions={questions} />
      </div>
    </section>
  );
}
