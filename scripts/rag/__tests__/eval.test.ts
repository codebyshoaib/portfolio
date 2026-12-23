import { describe, expect, it } from "vitest";
import { matchesAll, parseSse } from "../eval";
import cases from "../eval-cases.json";

describe("parseSse", () => {
  it("joins streamed deltas and keeps Groq's usage block", () => {
    const raw = [
      'data: {"choices":[{"delta":{"content":"I work at "}}]}',
      'data: {"choices":[{"delta":{"content":"Taleemabad."}}]}',
      'data: {"choices":[{"delta":{}}],"x_groq":{"usage":{"prompt_tokens":1200,"completion_tokens":40}}}',
      "data: [DONE]",
    ].join("\n");
    const { text, usage } = parseSse(raw);
    expect(text).toBe("I work at Taleemabad.");
    expect(usage).toEqual({ prompt_tokens: 1200, completion_tokens: 40 });
  });

  it("skips a partial line instead of failing the case", () => {
    const { text } = parseSse(
      'data: {"choices":[{"delta":{"content":"ok"}}]}\ndata: {"choi',
    );
    expect(text).toBe("ok");
  });
});

describe("matchesAll", () => {
  it("needs every pattern, case-insensitively", () => {
    expect(
      matchesAll("Full Stack Engineer at Taleemabad", [
        "taleemabad",
        "full[- ]stack",
      ]),
    ).toBe(true);
    expect(
      matchesAll("Full Stack Engineer", ["taleemabad", "full[- ]stack"]),
    ).toBe(false);
  });

  it("treats non-breaking spaces as spaces", () => {
    expect(matchesAll("Software Engineer at Har\u00a0Aik", ["Har Aik"])).toBe(
      true,
    );
  });

  it("treats curly apostrophes and non-breaking hyphens as plain", () => {
    expect(matchesAll("I don\u2019t know", ["don't"])).toBe(true);
    expect(matchesAll("full\u2011stack", ["full-stack"])).toBe(true);
    // An open pull request must not be scored as correct when called merged.
    const upstream = cases.find((c) => c.q.includes("Capacitor fix upstream"));
    const patterns = upstream?.expect ?? [];
    expect(
      matchesAll(
        "Yes, I opened a PR and it\u2019s now merged upstream.",
        patterns,
      ),
    ).toBe(false);
    // Both of these are real answers from the live twin, 23 December 2026.
    expect(
      matchesAll(
        "I opened a PR to the Capacitor repo that adds the runtime guard and merged it upstream, so the fix is now part of the official release.",
        patterns,
      ),
    ).toBe(false);
    expect(matchesAll("Yes, PR #8533 is open, not merged.", patterns)).toBe(
      true,
    );
    expect(
      matchesAll(
        "Yes, as pull request #8533. It hasn\u2019t been merged yet.",
        patterns,
      ),
    ).toBe(true);
  });
});
