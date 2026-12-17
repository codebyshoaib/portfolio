import { revalidateTag } from "next/cache";
import { type NextRequest, NextResponse } from "next/server";
import { parseBody } from "next-sanity/webhook";

// Sanity calls this on every publish, so edits show in seconds instead of
// waiting out the hourly revalidate. Every sanityFetch is tagged "sanity".
export async function POST(req: NextRequest) {
  const secret = process.env.SANITY_REVALIDATE_SECRET;
  // Fail closed: without a secret parseBody skips the signature check.
  if (!secret) {
    return NextResponse.json({ error: "not configured" }, { status: 500 });
  }

  const { isValidSignature } = await parseBody(req, secret, true);
  if (!isValidSignature) {
    return NextResponse.json({ error: "invalid signature" }, { status: 401 });
  }

  // expire: 0 so the next visitor gets fresh content, not one stale render.
  revalidateTag("sanity", { expire: 0 });
  return NextResponse.json({ revalidated: true });
}
