import { describe, expect, it } from "vitest";
import { movedAnchor } from "../moved-anchors";

describe("movedAnchor", () => {
  it("forwards sections and job rows that moved to /about", () => {
    expect(movedAnchor("#education")).toBe("/about#education");
    expect(movedAnchor("#now")).toBe("/about#now");
    expect(movedAnchor("#role-taleemabad-x-2026-02-01")).toBe(
      "/about#role-taleemabad-x-2026-02-01",
    );
  });

  it("leaves everything still on the home page alone", () => {
    for (const hash of [
      "",
      "#",
      "#work",
      "#experience",
      "#open-source",
      "#decisions",
      "#contact",
    ]) {
      expect(movedAnchor(hash)).toBeNull();
    }
  });
});
