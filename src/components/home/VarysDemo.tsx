"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useReducedMotion } from "@/hooks/use-reduced-motion";

type Lane = "plan" | "approve" | "run" | "done";

interface Task {
  readonly name: string;
  readonly lane: Lane;
  readonly note: string;
  /** The button on the card, when it waits for the visitor. */
  readonly ask?: "Approve" | "Allow";
  /** Stops halfway to ask before it sends something. */
  readonly risky?: boolean;
}

const LANES: readonly { id: Lane; title: string; text: string }[] = [
  { id: "plan", title: "Plan", text: "An agent writes a short plan" },
  { id: "approve", title: "Approve", text: "Nothing starts without a yes" },
  { id: "run", title: "Run", text: "Agents work on their own" },
  { id: "done", title: "Done", text: "Finished and reported" },
];

/** All made up. No task here ever ran. */
const START: readonly Task[] = [
  {
    name: "Fix the date on invoices",
    lane: "approve",
    note: "Plan ready: 2 steps",
    ask: "Approve",
  },
  {
    name: "Send the release email",
    lane: "approve",
    note: "Plan ready: 3 steps",
    ask: "Approve",
    risky: true,
  },
  { name: "Tidy the photo folder", lane: "done", note: "Report written" },
];
const MORE = [
  "Speed up the search page",
  "Write tests for the login form",
  "Update the setup guide",
  "Remove unused images",
];

// The server has no layout to measure, and React warns if asked to.
const useBrowserLayoutEffect =
  typeof window === "undefined" ? useEffect : useLayoutEffect;

export function VarysDemo() {
  const reduced = useReducedMotion();
  const [tasks, setTasks] = useState(START);
  const [added, setAdded] = useState(0);
  const [status, setStatus] = useState(
    "You are the boss here: approve a task and watch it move.",
  );
  const root = useRef<HTMLDivElement>(null);
  const alive = useRef(true);
  /** Card positions before a move, so each card can slide from there. */
  const before = useRef(new Map<string, DOMRect>());
  const focusNext = useRef<string | null>(null);

  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
    };
  }, []);

  const cards = () => [
    ...(root.current?.querySelectorAll<HTMLElement>("[data-task]") ?? []),
  ];

  // Runs after every move, which is what changes `tasks`.
  useBrowserLayoutEffect(() => {
    for (const card of cards()) {
      const name = card.dataset.task ?? "";
      const was = before.current.get(name);
      if (was) {
        const is = card.getBoundingClientRect();
        const x = was.left - is.left;
        const y = was.top - is.top;
        if (x || y) {
          card.animate(
            [{ transform: `translate(${x}px, ${y}px)` }, { transform: "none" }],
            { duration: 420, easing: "cubic-bezier(.2,.7,.2,1)" },
          );
        }
      }
      // The pressed button is gone; keep the keyboard on the card it belonged to.
      if (name === focusNext.current) {
        card.focus({ preventScroll: true });
        focusNext.current = null;
      }
    }
    before.current.clear();
  }, [tasks]);

  /** Changes one card; a change of lane puts it at the top of the new one. */
  const update = (name: string, change: Partial<Task>) => {
    if (change.lane && !reduced) {
      before.current = new Map(
        cards().map((c) => [c.dataset.task ?? "", c.getBoundingClientRect()]),
      );
    }
    setTasks((old) => {
      const task = old.find((t) => t.name === name);
      if (!task) return old;
      const next = { ...task, ask: undefined, ...change };
      return change.lane
        ? [next, ...old.filter((t) => t.name !== name)]
        : old.map((t) => (t.name === name ? next : t));
    });
  };

  const wait = async (ms: number) => {
    await new Promise((r) => setTimeout(r, ms));
    return alive.current;
  };

  const finish = (name: string) => {
    update(name, { lane: "done", note: "Report written" });
    setStatus(`“${name}” is done.`);
  };

  const approve = async ({ name, risky }: Task) => {
    focusNext.current = name;
    update(name, { lane: "run", note: "Working…" });
    setStatus(`You approved “${name}”. An agent is working on it.`);
    if (!(await wait(2200))) return;
    if (!risky) return finish(name);
    update(name, {
      note: "Wants to email customers. Waiting for you.",
      ask: "Allow",
    });
    setStatus(
      `“${name}” has stopped. It wants to send an email, and only you can allow that.`,
    );
  };

  const allow = async ({ name }: Task) => {
    focusNext.current = name;
    update(name, { note: "Sending…" });
    if (await wait(900)) finish(name);
  };

  const add = async () => {
    const name = MORE[added];
    if (!name) return;
    setAdded(added + 1);
    setTasks((old) => [
      ...old,
      { name, lane: "plan", note: "Writing a plan…" },
    ]);
    setStatus(`“${name}” is being planned.`);
    if (!(await wait(1500))) return;
    update(name, {
      lane: "approve",
      note: "Plan ready: 3 steps",
      ask: "Approve",
    });
    setStatus(`The plan for “${name}” is ready. It waits for your yes.`);
  };

  const noneLeft = added >= MORE.length;

  return (
    <div className="stage" ref={root}>
      <div className="lanes">
        {LANES.map((lane) => (
          <div key={lane.id} className="lane">
            <h4>{lane.title}</h4>
            <p>{lane.text}</p>
            <ul aria-label={`${lane.title}: tasks`}>
              {tasks
                .filter((t) => t.lane === lane.id)
                .map((t) => (
                  <li
                    key={t.name}
                    data-task={t.name}
                    tabIndex={-1}
                    className={t.ask === "Allow" ? "task is-asking" : "task"}
                  >
                    <b>{t.name}</b>
                    <small>{t.note}</small>
                    {t.ask && (
                      <button
                        type="button"
                        className="btn btn-main"
                        onClick={() =>
                          t.ask === "Allow" ? allow(t) : approve(t)
                        }
                      >
                        {t.ask}
                        <span className="sr-only">: {t.name}</span>
                      </button>
                    )}
                  </li>
                ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="varys-controls">
        <button type="button" className="btn" onClick={add} disabled={noneLeft}>
          {noneLeft ? "That’s all of them" : "Add a task"}
        </button>
        <output>{status}</output>
      </div>
    </div>
  );
}
