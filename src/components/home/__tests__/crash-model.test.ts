import { describe, expect, it } from "vitest";
import { crashState, formatMb } from "../crash-model";

describe("crashState", () => {
  it("dies only past the 192 MB limit", () => {
    expect(crashState(55, false).dead).toBe(false);
    expect(crashState(100, false)).toMatchObject({ dead: true, used: 266 });
  });

  it("survives any size once messages are cut to 8 KB", () => {
    const state = crashState(100, true);
    expect(state.dead).toBe(false);
    expect(formatMb(state.used)).toBe("8\u00a0KB");
    expect(state.message).toContain("266\u00a0MB");
  });

  it("does not claim to cut a message that was already small", () => {
    expect(crashState(0, true).message).toMatch(/already under 8 KB/);
  });
});
