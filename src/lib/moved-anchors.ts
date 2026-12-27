/**
 * Sections that lived on the home page and now live on /about. A hash never
 * reaches the server, so an old link like /#education can only be forwarded in
 * the browser (see components/home/ForwardOldAnchors.tsx).
 *
 * #work, #experience, #open-source, #decisions and #contact still exist on the
 * home page and need no entry here.
 */
const MOVED = new Set(["now", "education"]);

/** The new address for a hash that moved, or null when it did not. */
export function movedAnchor(hash: string): string | null {
  const id = hash.replace(/^#/, "");
  // role-*: one row per job, linked from the career timeline.
  return MOVED.has(id) || id.startsWith("role-") ? `/about#${id}` : null;
}
