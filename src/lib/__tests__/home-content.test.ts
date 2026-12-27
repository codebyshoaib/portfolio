import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import * as content from "../home-content";

const study = (slug: string) =>
  readFileSync(resolve(__dirname, `../../../content/work/${slug}.md`), "utf-8");

const { EXAM, CRASH, VARYS } = content;

describe("home page figures", () => {
  // The home page may only repeat what a case study already says.
  it.each([
    ["exam-generator", ["5,000", "two regions"]],
    ["crash-hunt", ["1,900", "7 days", "266 MB", "192 MB", "8 KB"]],
    ["varys", ["189", "17 December 2026"]],
    ["ai-twin", ["19 of 20"]],
  ])("%s states every figure the home page uses", (slug, figures) => {
    const text = study(slug);
    for (const figure of figures) expect(text).toContain(figure);
  });

  it("shows those figures, with a date on the one that grows", () => {
    expect(EXAM.number).toBe("5,000+");
    expect(CRASH.number).toBe("1,900");
    expect(CRASH.note).toMatch(/266\sMB, 192\sMB and 8\sKB/);
    expect(VARYS.number).toBe("189");
    expect(VARYS.numberLabel).toContain("17 December 2026");
  });
});

describe("home page wording", () => {
  it("labels every demo as a drawing with made-up content", () => {
    for (const { note } of [EXAM, CRASH, VARYS]) {
      expect(note).toMatch(/illustration|drawing/);
      expect(note).toMatch(/made[- ]up/);
    }
  });

  it("calls the Capacitor fix open, never merged", () => {
    const capacitor = content.OPEN_SOURCE_PICKS.find(
      (p) => p.name === "Capacitor",
    );
    expect(capacitor?.state).toMatch(/^Open pull request/);
    expect(capacitor?.state).not.toMatch(/merged/i);
  });
});
