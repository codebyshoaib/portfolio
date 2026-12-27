"use client";

import { type ReactNode, useEffect, useRef, useState } from "react";
import { useReducedMotion } from "@/hooks/use-reduced-motion";

const PLANT = (
  <svg
    viewBox="0 0 120 96"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    role="img"
    aria-label="Line drawing of a plant with a flower, leaves, stem and roots"
  >
    <path d="M52 24v46M52 48c-14 0-20-8-20-14 12 0 20 6 20 14zM52 56c14 0 20-8 20-14-12 0-20 6-20 14zM30 70h44M52 70c0 8-8 10-12 20M52 70c0 10 0 12 1 21M52 70c0 8 8 10 12 20" />
    <circle cx="52" cy="16" r="8" />
    <path d="M64 16h26M74 46h16M66 84h24" strokeDasharray="2 4" />
  </svg>
);

interface Question {
  readonly text: string;
  readonly drawing?: ReactNode;
}

/** Made up for this page. Not from any real paper, school or curriculum. */
const CHAPTERS: readonly { name: string; questions: readonly Question[] }[] = [
  {
    name: "Plants and animals",
    questions: [
      { text: "Label the parts of the plant.", drawing: PLANT },
      {
        text: "Name one part a plant cell has that an animal cell does not.",
      },
    ],
  },
  {
    name: "Food and health",
    questions: [
      { text: "Name one food that is rich in protein." },
      { text: "Why does the body need water?" },
    ],
  },
  {
    name: "Solids, liquids and gases",
    questions: [
      { text: "What happens to the particles in ice when it melts?" },
      { text: "Give one everyday example of evaporation." },
    ],
  },
  {
    name: "Heat and light",
    questions: [
      {
        text: "Why does a metal spoon in hot tea feel hotter than a wooden one?",
      },
      { text: "Draw a ray of light bouncing off a flat mirror." },
    ],
  },
  {
    name: "Earth and sky",
    questions: [
      { text: "What causes day and night?" },
      { text: "How long does the Earth take to go around the Sun?" },
    ],
  },
];

const MARKS = 5;
const READY = "Ready to print, as DOCX or PDF";

const questionsFor = (picked: ReadonlySet<number>) =>
  CHAPTERS.flatMap((c, i) => (picked.has(i) ? c.questions : []));

const START: ReadonlySet<number> = new Set([0, 3]);

export function ExamDemo() {
  const reduced = useReducedMotion();
  const [picked, setPicked] = useState(START);
  const [flaky, setFlaky] = useState(false);
  const [paper, setPaper] = useState(() => questionsFor(START));
  const [files, setFiles] = useState(READY);
  const [status, setStatus] = useState(
    "This paper covers 2 chapters. Change them and make a new one.",
  );
  /** Bumped by every new run, so an older one still waiting stops. */
  const run = useRef(0);

  useEffect(
    () => () => {
      run.current++;
    },
    [],
  );

  const toggle = (i: number) =>
    setPicked((old) => {
      const next = new Set(old);
      if (!next.delete(i)) next.add(i);
      return next;
    });

  const make = async () => {
    const me = ++run.current;
    /** Waits, then says whether this run is still the current one. */
    const wait = async (ms: number) => {
      await new Promise((r) => setTimeout(r, ms));
      return me === run.current;
    };

    const questions = questionsFor(picked);
    if (!questions.length) {
      setFiles(READY);
      setStatus("Pick at least one chapter first.");
      return;
    }

    setFiles("Writing the paper…");
    setPaper([]);
    setStatus("Asking the AI for questions…");
    if (!(await wait(600))) return;
    if (flaky) {
      setStatus(
        "The AI did not answer. Trying again, so the paper is late, not lost…",
      );
      if (!(await wait(1500))) return;
    }
    if (!reduced) {
      for (let n = 1; n < questions.length; n++) {
        setPaper(questions.slice(0, n));
        if (!(await wait(150))) return;
      }
    }
    setPaper(questions);
    setFiles(READY);
    setStatus(
      `Done: ${questions.length} questions from ${picked.size} ${
        picked.size === 1 ? "chapter" : "chapters"
      }.`,
    );
  };

  return (
    <div className="stage exam-demo">
      <div>
        <fieldset>
          <legend>Class 6 Science: pick chapters</legend>
          {CHAPTERS.map((c, i) => (
            <label key={c.name}>
              <input
                type="checkbox"
                checked={picked.has(i)}
                onChange={() => toggle(i)}
              />
              {c.name}
            </label>
          ))}
        </fieldset>
        <label className="flaky">
          <input
            type="checkbox"
            checked={flaky}
            onChange={(e) => setFlaky(e.target.checked)}
          />
          Test it: make the AI fail once
        </label>
        <button type="button" className="btn btn-main" onClick={make}>
          Make the paper
        </button>
        <output className="exam-status">{status}</output>
      </div>

      {/* biome-ignore lint/a11y/useSemanticElements: a drawing of a sheet of paper, not a form fieldset */}
      <div className="paper" role="group" aria-label="Sample exam paper">
        <div className="paper-top">
          <strong>Sample School</strong>
          Class 6 Science
          <div className="paper-meta">
            <span>Name: ________</span>
            <span>Total marks: {paper.length * MARKS}</span>
          </div>
        </div>
        <ol>
          {paper.map((q, i) => (
            <li key={q.text}>
              <span>{i + 1}.</span>
              <div>
                {q.text}
                {q.drawing}
              </div>
              <span>({MARKS})</span>
            </li>
          ))}
        </ol>
        <p className="paper-files">{files}</p>
      </div>
    </div>
  );
}
