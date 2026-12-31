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
    question: "What will it cost?",
    answer: (
      <p>
        {facts.price}. No ads, no subscription, no energy that runs out, and
        nothing you have to buy later to finish a story. The price itself
        hasn&rsquo;t been announced yet.
      </p>
    ),
  },
  {
    question: "When is it out?",
    answer: (
      <p>
        There is no date yet. It comes to Steam first, and the Discord will hear
        about it before anywhere else.
      </p>
    ),
  },
  {
    question: "Will it come to tablets or phones?",
    answer: (
      <>
        <p>
          Tablets, hopefully. Android tablets through Google Play and
          Huawei&rsquo;s through AppGallery are both being looked into, and they
          will only happen if drawing with a finger or a pen feels as good as it
          should.
        </p>
        <p>
          Phones are harder. The page you draw on would be very small, and the
          drawing is the whole point.
        </p>
      </>
    ),
  },
  {
    question: "Where do my drawings go?",
    answer: (
      <p>
        Nowhere. The game recognises them on your own computer, needs no
        account, and never goes online. {facts.sharing}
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
        note="Memory, graphics and disk space will be listed once they have been measured on real computers."
      />
    ),
  },
];

/** What people ask before they buy a game, answered as things stand today. */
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
