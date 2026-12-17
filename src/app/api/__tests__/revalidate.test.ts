import { beforeEach, describe, expect, it, vi } from "vitest";

const revalidateTag = vi.fn();
vi.mock("next/cache", () => ({ revalidateTag }));

const parseBody = vi.fn();
vi.mock("next-sanity/webhook", () => ({ parseBody }));

const { POST } = await import("../revalidate/route");
const req = () =>
  new Request("http://x/api/revalidate", { method: "POST", body: "{}" });

describe("POST /api/revalidate", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.stubEnv("SANITY_REVALIDATE_SECRET", "s3cret");
  });

  it("clears the sanity cache tag on a valid signature", async () => {
    parseBody.mockResolvedValue({ isValidSignature: true, body: {} });
    // biome-ignore lint/suspicious/noExplicitAny: NextRequest stand-in
    const res = await POST(req() as any);
    expect(res.status).toBe(200);
    expect(parseBody).toHaveBeenCalledWith(expect.anything(), "s3cret", true);
    expect(revalidateTag).toHaveBeenCalledWith("sanity", { expire: 0 });
  });

  it("rejects a bad signature without revalidating", async () => {
    parseBody.mockResolvedValue({ isValidSignature: false, body: null });
    // biome-ignore lint/suspicious/noExplicitAny: NextRequest stand-in
    const res = await POST(req() as any);
    expect(res.status).toBe(401);
    expect(revalidateTag).not.toHaveBeenCalled();
  });

  it("fails closed when the secret is not configured", async () => {
    vi.stubEnv("SANITY_REVALIDATE_SECRET", "");
    // biome-ignore lint/suspicious/noExplicitAny: NextRequest stand-in
    const res = await POST(req() as any);
    expect(res.status).toBe(500);
    expect(parseBody).not.toHaveBeenCalled();
    expect(revalidateTag).not.toHaveBeenCalled();
  });
});
