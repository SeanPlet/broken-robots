import { LoopVideo } from "../../../components/LoopVideo.tsx";
import { Reveal } from "../../../components/Reveal.tsx";
import { Heading, Hill, loop } from "../kit.tsx";
import "./how-to-play.css";

const steps = [
  {
    clip: "throw",
    title: "Throw your favourite toy",
    text: "Let go when the marker is in the green. The closer to the star, the further it flies.",
    label:
      "The golden retriever waits while the marker crosses the green, then runs after a perfect throw.",
  },
  {
    clip: "chase",
    title: "Watch your dog chase it",
    text: "Steer down the road, jump the bars, fly through the hoops, and pounce before the ball stops rolling.",
    label:
      "The golden retriever runs through the dog park, collecting biscuits.",
  },
  {
    clip: "upgrade",
    title: "Earn biscuits and unlock upgrades",
    text: "Spend them on longer throws, quicker paws, or a magnet that brings the treats to you.",
    label: "Biscuits are spent on longer throws and a higher top speed.",
  },
  {
    clip: "catch",
    title: "Beat your personal best and explore new environments",
    text: "Every new best opens more of the road, and now and then a new dog is waiting there.",
    label:
      "The dog catches the ball at 115 metres and comes home with a well earned pile of biscuits.",
  },
] as const;

export function HowToPlay() {
  return (
    <section id="play" className="gf-section" aria-labelledby="play-heading">
      <Hill />
      <div className="gf-inner">
        <Heading id="play-heading" title="One more throw, that’s all.">
          The first runs are over in seconds. By the last one you have crossed
          eight places, and it is still very easy to have another.
        </Heading>
        <ol className="gf-steps">
          {steps.map((step, index) => {
            const clip = loop(step.clip);
            return (
              <Reveal as="li" key={step.clip} delay={(index % 2) * 120}>
                <div className="gf-frame">
                  <LoopVideo
                    sources={clip.sources}
                    poster={clip.poster}
                    width={clip.width}
                    height={clip.height}
                    label={step.label}
                  />
                </div>
                <div className="gf-step-words">
                  <span className="gf-step-number" aria-hidden="true">
                    {index + 1}
                  </span>
                  <div>
                    <h3>{step.title}</h3>
                    <p>{step.text}</p>
                  </div>
                </div>
              </Reveal>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
