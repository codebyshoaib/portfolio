/**
 * The words and figures on the home page that are written for it, in one place.
 *
 * Everything a CMS edit should change (the headline, photo, links, CV, job
 * titles and dates) comes from Sanity instead. Every figure here is one the case
 * studies in content/work already state; home-content.test.ts holds the two together,
 * so a number cannot change on one side only.
 *
 * \u00a0 keeps a number and its unit on one line.
 */

export const ROLE_LINE =
  "Forward deployed engineer (AI) at Taleemabad, Islamabad";

export const BIO =
  "I built the AI exam generator that 5,000+ teachers use. I mostly write Python and TypeScript, usually with Django and React.";

/** Spelled out because the CMS field only says "open". */
export const AVAILABILITY =
  "Open to remote forward deployed and AI engineering roles.";

export const CAPACITOR_PR = "https://github.com/ionic-team/capacitor/pull/8533";

export interface ProjectCopy {
  readonly slug: "exam-generator" | "crash-hunt" | "varys";
  readonly number: string;
  readonly numberLabel: string;
  readonly title: string;
  /** Under the demo: says it is a drawing and what in it is made up. */
  readonly note: string;
  readonly problem: string;
  readonly did: string;
  readonly result: string;
  readonly link: string;
}

export const EXAM: ProjectCopy = {
  slug: "exam-generator",
  number: "5,000+",
  numberLabel: "teachers use it",
  title: "AI exam generator: pick the chapters, get a paper to print",
  note: "An illustration with a made-up school and questions, not a screenshot of the product.",
  problem:
    "Teachers on Taleemabad’s platform write their own exam papers. A paper only helps if it comes out as a file the school can print.",
  did: "I built all of it: the screens where teachers choose, the service that asks the AI and tries again when it fails, and the DOCX and PDF export with pictures.",
  result:
    "More than 5,000 teachers use it. The same tool serves two different curricula.",
  link: "Read how I built the exam generator",
};

export const CRASH: ProjectCopy = {
  slug: "crash-hunt",
  number: "1,900",
  numberLabel: "crashes in 7 days, all with one cause",
  title: "The crash hunt: one log message was killing cheap phones",
  note: "A simplified drawing. The app is made up; 266\u00a0MB, 192\u00a0MB and 8\u00a0KB are the real figures.",
  problem:
    "The app kept dying on low-cost Android phones. Every crash asked for the same 266\u00a0MB of memory, on phones that allow about 192\u00a0MB.",
  did: "After two days of wrong guesses, I read the source of Capacitor, the library under the app. It built every log message in memory, however big. I cut messages to 8\u00a0KB and added three more safeguards.",
  // The page appends the pull request link and its state.
  result: "The fix runs in our app today. I also sent one to Capacitor itself:",
  link: "Read the full crash hunt",
};

export const VARYS: ProjectCopy = {
  slug: "varys",
  number: "189",
  numberLabel: "tasks completed by 17 December 2026",
  title: "Varys: coding agents work overnight, and ask before anything risky",
  note: "An illustration with made-up tasks, not a screenshot of Varys.",
  problem:
    "Running coding agents one chat at a time made me the scheduler: starting them, watching them, deciding what each one could touch.",
  did: "Starting from an open-source orchestrator, I run a queue where I approve each plan first. Deploys, messages, payments and deletions stop and wait for me.",
  result:
    "189 tasks completed by 17 December 2026. It runs on my own work every day.",
  link: "Read how Varys works",
};

/** One short line per job. Title and dates come from the CMS, as on /about. */
export const JOB_LINES: Readonly<Record<string, string>> = {
  Taleemabad:
    "Built the exam generator, traced the crashes, fixed offline sync and built the login service.",
  "Har Aik Global Associates":
    "Ran DevOps for a team of five and moved a live product from Google Cloud to Oracle Cloud.",
  "Digital Tent Studio":
    "Built Node APIs that load data into MongoDB, and React pages rendered on the server.",
  "MHD Creations":
    "Delivered 20+ client projects from start to finish. Five clients kept coming back.",
};

export const OPEN_SOURCE_PICKS = [
  {
    name: "Capacitor",
    href: CAPACITOR_PR,
    text: "Caps the size of log messages so they can’t crash low-memory Android phones.",
    state: "Open pull request, waiting for review",
  },
  {
    name: "Whozit",
    href: "https://github.com/Haroon966/Whozit/pull/3",
    text: "Adds sign-up, login and admin approval, so several organisations can share one server.",
    state: "Three pull requests, merged",
  },
  {
    name: "linkedin-skills",
    href: "https://github.com/sergebulaev/linkedin-skills/pull/35",
    text: "Fixes a text pattern that stopped the tool working on Python 3.11 and newer.",
    state: "Pull request, merged",
  },
] as const;

export const MORE_LINKS = [
  {
    title: "Ask my AI twin",
    href: "/work/ai-twin",
    text: "A chat that answers questions about my work. It got 19 of 20 right on its own test.",
  },
  {
    title: "Decision log",
    href: "/decisions",
    text: "Engineering choices I made, what I turned down, and what each one cost.",
  },
  {
    title: "Notes",
    href: "/notes",
    text: "Shorter pieces on things I learned while building.",
  },
  {
    title: "All work",
    href: "/work",
    text: "Every case study and the smaller projects.",
  },
  {
    title: "About me",
    href: "/about",
    text: "Every job in detail, my education, what I’m doing now, and all my open source work.",
  },
] as const;
