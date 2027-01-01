import { LoopVideo } from "../../../components/LoopVideo.tsx";
import { Reveal } from "../../../components/Reveal.tsx";
import { Heading, Rim, loop } from "../kit.tsx";
import "./how-to-play.css";

const steps = [
  {
    clip: "table",
    title: "Match a card",
    text: "Play one with the same colour or number as the card on the pile. If nothing fits, pick up until something does.",
    label: "You play a red Skip, and the duck misses its turn.",
  },
  {
    clip: "block",
    title: "Mess with everybody",
    text: "Make them pick up, skip their turn or swap hands with them. And when they come for you, shout Haikona!",
    label:
      "You have to pick up 6 cards, and a Haikona! card stops it. You don’t pick up anything.",
  },
  {
    clip: "flip",
    title: "Fight for it",
    text: "Some cards flip the whole table over into a minigame. Win it and you throw away a third of your hand. Come last and you pick up 2.",
    label:
      "An Everybody card is played. The cards fly off and the table turns over into an arena.",
  },
] as const;

export function HowToPlay() {
  return (
    <section id="play" className="hk-section" aria-labelledby="play-heading">
      <Rim flip />
      <div className="hk-inner">
        <Heading id="play-heading" title="How to play">
          The first one with no cards left wins.
        </Heading>
        <ol className="hk-steps">
          {steps.map((step, index) => (
            <Reveal as="li" key={step.clip} delay={index * 80}>
              <div className="hk-frame">
                <LoopVideo {...loop(step.clip)} label={step.label} />
              </div>
              <h3>
                <span className="hk-step-number" aria-hidden="true">
                  {index + 1}
                </span>
                {step.title}
              </h3>
              <p>{step.text}</p>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  );
}
