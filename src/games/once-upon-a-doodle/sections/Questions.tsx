import { Faq, type Question } from "../../../components/Faq.tsx";
import { SystemRequirements } from "../../../components/SystemRequirements.tsx";
import { facts, languages } from "../data/facts.ts";
import "./questions.css";

const questions: Question[] = [
  {
    question: "What if I can’t draw?",
    answer: (
      <p>
        Then you are who it was made for. Nobody is ever told that a drawing is
        wrong, and the stories have a good deal to say about the odd ones. Give
        the knight a banana and see.
      </p>
    ),
  },
  {
    question: "What does it cost?",
    answer: (
      <p>
        {facts.price}. No ads, no subscription, no energy that runs out, and
        nothing you have to buy later to finish a story.
      </p>
    ),
  },
  {
    question: "Can I play it on a tablet or a phone?",
    answer: (
      <>
        <p>
          On a tablet, yes. Get it from Google Play for an Android tablet or
          from AppGallery for a Huawei one, and draw with your finger or a pen.
        </p>
        <p>
          It isn&rsquo;t on phones. The page you draw on would be very small.
        </p>
      </>
    ),
  },
  {
    question: "Where do my drawings go?",
    answer: (
      <p>
        Nowhere. The game recognises them on your own computer or tablet, needs
        no account, and never goes online. {facts.sharing}
      </p>
    ),
  },
  {
    question: "What does it run on?",
    answer: (
      <SystemRequirements
        requirements={[
          { part: "System", needs: facts.platform },
          { part: "Drawing with", needs: facts.input },
          { part: "Players", needs: facts.players },
          { part: "Languages", needs: `${languages.length}` },
          { part: "Internet", needs: "Not needed" },
        ]}
      />
    ),
  },
];

/** What people ask before they buy a game, answered. */
export function Questions() {
  return (
    <section
      id="questions"
      className="doodle-section"
      data-surface="night"
      aria-labelledby="questions-heading"
    >
      <div className="doodle-section-inner questions">
        <h2 id="questions-heading" className="doodle-heading">
          Can I ask one more thing?
        </h2>
        <Faq questions={questions} />
      </div>
    </section>
  );
}
