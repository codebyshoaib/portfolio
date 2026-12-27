import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { CrashDemo } from "../CrashDemo";
import { ExamDemo } from "../ExamDemo";
import { VarysDemo } from "../VarysDemo";

const pass = (ms: number) =>
  act(async () => {
    await vi.advanceTimersByTimeAsync(ms);
  });
const press = (name: string | RegExp) =>
  fireEvent.click(screen.getByRole("button", { name }));

beforeEach(() => {
  vi.useFakeTimers();
  // jsdom has neither; reduced motion also keeps the demos free of animation.
  window.matchMedia = vi.fn().mockReturnValue({
    matches: true,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  });
});
afterEach(() => {
  vi.useRealTimers();
});

describe("ExamDemo", () => {
  const paper = () => screen.getByRole("group", { name: "Sample exam paper" });
  const questions = () => within(paper()).queryAllByRole("listitem");

  it("starts with a finished paper, so it reads without JavaScript", () => {
    render(<ExamDemo />);
    expect(questions()).toHaveLength(4);
    expect(paper()).toHaveTextContent("Total marks: 20");
  });

  it("writes a paper from the chosen chapters", async () => {
    render(<ExamDemo />);
    fireEvent.click(screen.getByLabelText("Food and health"));
    press("Make the paper");
    await pass(700);
    expect(questions()).toHaveLength(6);
    expect(screen.getByRole("status")).toHaveTextContent(
      "Done: 6 questions from 3 chapters.",
    );
  });

  it("tries again when the AI fails once", async () => {
    render(<ExamDemo />);
    fireEvent.click(screen.getByLabelText(/make the AI fail once/));
    press("Make the paper");
    await pass(700);
    expect(screen.getByRole("status")).toHaveTextContent("Trying again");
    await pass(1500);
    expect(questions()).toHaveLength(4);
  });

  it("asks for a chapter when none is chosen", () => {
    render(<ExamDemo />);
    fireEvent.click(screen.getByLabelText("Plants and animals"));
    fireEvent.click(screen.getByLabelText("Heat and light"));
    press("Make the paper");
    expect(screen.getByRole("status")).toHaveTextContent("Pick at least one");
  });
});

describe("CrashDemo", () => {
  it("kills the phone with the big message, and the fix revives it", () => {
    render(<CrashDemo />);
    const status = screen.getByRole("status");
    press("Send the 266 MB message");
    expect(status).toHaveTextContent("so the app dies");
    fireEvent.click(screen.getByRole("switch"));
    expect(status).toHaveTextContent("the app keeps running");
  });

  it("says the message size on the slider in words", () => {
    render(<CrashDemo />);
    const slider = screen.getByLabelText("Make the message bigger");
    fireEvent.change(slider, { target: { value: "100" } });
    expect(slider).toHaveAttribute("aria-valuetext", "266\u00a0MB message");
  });
});

describe("VarysDemo", () => {
  const lane = (name: string) =>
    screen.getByRole("list", { name: `${name}: tasks` });

  it("runs an approved task to done and keeps focus on its card", async () => {
    render(<VarysDemo />);
    press("Approve: Fix the date on invoices");
    expect(lane("Run")).toHaveTextContent("Fix the date on invoices");
    expect(document.activeElement).toHaveTextContent(
      "Fix the date on invoices",
    );
    await pass(2300);
    expect(lane("Done")).toHaveTextContent("Fix the date on invoices");
  });

  it("stops a risky task until the visitor allows it", async () => {
    render(<VarysDemo />);
    press("Approve: Send the release email");
    await pass(5000);
    expect(lane("Run")).toHaveTextContent("Waiting for you");
    press("Allow: Send the release email");
    await pass(1000);
    expect(lane("Done")).toHaveTextContent("Send the release email");
  });

  it("plans a new task, then waits for approval", async () => {
    render(<VarysDemo />);
    press("Add a task");
    expect(lane("Plan")).toHaveTextContent("Speed up the search page");
    await pass(1600);
    expect(
      screen.getByRole("button", { name: "Approve: Speed up the search page" }),
    ).toBeInTheDocument();
  });
});
