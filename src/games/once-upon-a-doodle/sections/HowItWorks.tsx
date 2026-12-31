import { useId, useRef, useState, type KeyboardEvent } from "react";
import chooseWebm from "../media/steps/choose.webm";
import chooseMp4 from "../media/steps/choose.mp4";
import choosePoster from "../media/steps/choose-poster.webp";
import promptWebm from "../media/steps/prompt.webm";
import promptMp4 from "../media/steps/prompt.mp4";
import promptPoster from "../media/steps/prompt-poster.webp";
import drawWebm from "../media/steps/draw.webm";
import drawMp4 from "../media/steps/draw.mp4";
import drawPoster from "../media/steps/draw-poster.webp";
import storyWebm from "../media/steps/story.webm";
import storyMp4 from "../media/steps/story.mp4";
import storyPoster from "../media/steps/story-poster.webp";
import keep960 from "../media/steps/keep-960.webp";
import keep640 from "../media/steps/keep-640.webp";
import { av1, h264, LoopVideo } from "../../../components/LoopVideo.tsx";
import { Icon } from "../ui.tsx";
import "./how-it-works.css";

interface Step {
  id: string;
  title: string;
  text: string;
  label: string;
  video?: { webm: string; mp4: string; poster: string };
  image?: { small: string; large: string };
}

const steps: Step[] = [
  {
    id: "choose",
    title: "Choose tonight’s story",
    text: "“Which one shall we read tonight?” Dad holds up the books. Each one is a whole adventure, read in a single sitting.",
    label: "Choosing a storybook on the shelf in Once Upon a Doodle",
    video: { webm: chooseWebm, mp4: chooseMp4, poster: choosePoster },
  },
  {
    id: "read",
    title: "Dad reads, until a picture is missing",
    text: "Dad reads the story line by line and the child chimes in. When the page has no picture, he asks you for one: “Draw a bridge connecting both marked riverbanks.”",
    label:
      "Dad reading the knight's story, with the bridge missing from the page",
    video: { webm: promptWebm, mp4: promptMp4, poster: promptPoster },
  },
  {
    id: "draw",
    title: "Draw it your way",
    text: "Crayons in 16 colours, three sizes, paint, an eraser and as much undo as you like. There is no wrong drawing: nobody is ever told their picture is wrong.",
    label: "Drawing a green dragon with crayons on the right-hand page",
    video: { webm: drawWebm, mp4: drawMp4, poster: drawPoster },
  },
  {
    id: "story",
    title: "Your picture joins the story",
    text: "Press “I’m done!” and your drawing steps onto the page, exactly as you drew it. Dad reacts to what he sees, and later pages bring it back.",
    label: "The drawn dragon appearing in the story's cave",
    video: { webm: storyWebm, mp4: storyMp4, poster: storyPoster },
  },
  {
    id: "keep",
    title: "Keep the storybook",
    text: "Every finished night goes on your shelf, with your drawings on the cover. Watch it again, or read the book once more and find a different ending.",
    label:
      "The My storybooks shelf, with finished nights and the stars found in each book",
    image: { small: keep640, large: keep960 },
  },
];

/**
 * One night in five steps, shown in the game's open storybook: the step's
 * footage on the left page, its words on the right, and the game's progress
 * stars to move between them.
 */
export function HowItWorks() {
  const [current, setCurrent] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const panelId = useId();
  const step = steps[current];

  function go(index: number, focus = false) {
    const next = (index + steps.length) % steps.length;
    setCurrent(next);
    if (focus) tabs.current[next]?.focus();
  }

  function keys(event: KeyboardEvent) {
    const move = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
    if (move) go(current + move, true);
    else if (event.key === "Home") go(0, true);
    else if (event.key === "End") go(steps.length - 1, true);
    else return;
    event.preventDefault();
  }

  return (
    <section
      id="how"
      className="doodle-section"
      data-surface="paper"
      aria-labelledby="how-heading"
    >
      <div className="doodle-section-inner">
        <p className="doodle-eyebrow">How a night works</p>
        <h2 id="how-heading" className="doodle-heading">
          Five steps from{" "}
          <span className="doodle-underline">“one story before bed?”</span> to
          goodnight.
        </h2>

        <div className="how-book">
          <div
            id={panelId}
            className="how-pages"
            role="tabpanel"
            aria-labelledby={`${panelId}-tab-${current}`}
          >
            <div className="how-page how-page-media">
              {step.video ? (
                <LoopVideo
                  key={step.id}
                  className="how-media"
                  sources={[
                    { src: step.video.webm, type: av1 },
                    { src: step.video.mp4, type: h264 },
                  ]}
                  poster={step.video.poster}
                  label={step.label}
                  width={960}
                  height={540}
                />
              ) : (
                step.image && (
                  <img
                    key={step.id}
                    className="how-media"
                    src={step.image.large}
                    srcSet={`${step.image.small} 640w, ${step.image.large} 960w`}
                    sizes="(max-width: 48rem) 90vw, 40vw"
                    width="960"
                    height="540"
                    alt={step.label}
                    loading="lazy"
                  />
                )
              )}
            </div>
            {/* Every step's words share these rows, laid over each other, so
                the title and text begin in the same place for each step and
                the buttons below never move. */}
            <div className="how-page how-page-words">
              <p className="how-count">
                Step {current + 1} of {steps.length}
              </p>
              {steps.map((item, index) => (
                <div
                  key={item.id}
                  className="how-words"
                  data-shown={index === current}
                >
                  <h3 className="how-title">{item.title}</h3>
                  <p className="how-text">{item.text}</p>
                </div>
              ))}
              <div className="how-turn">
                <button
                  type="button"
                  className="doodle-button how-turn-button"
                  onClick={() => go(current - 1)}
                >
                  <Icon name="left" />
                  <span className="visually-hidden">Previous step</span>
                </button>
                <button
                  type="button"
                  className="doodle-button how-turn-button"
                  data-kind="leaf"
                  onClick={() => go(current + 1)}
                >
                  <span className="visually-hidden">Next step</span>
                  <Icon name="right" />
                </button>
              </div>
            </div>
          </div>
        </div>

        <div
          className="how-steps"
          role="tablist"
          aria-label="Steps of a night"
          onKeyDown={keys}
        >
          {steps.map((item, index) => (
            <button
              key={item.id}
              ref={(element) => {
                tabs.current[index] = element;
              }}
              id={`${panelId}-tab-${index}`}
              type="button"
              role="tab"
              className="how-step"
              data-state={
                index < current ? "done" : index === current ? "now" : "todo"
              }
              aria-selected={index === current}
              aria-controls={panelId}
              tabIndex={index === current ? 0 : -1}
              onClick={() => go(index)}
            >
              <span className="how-step-star" aria-hidden="true" />
              <span className="how-step-label">{item.title}</span>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
