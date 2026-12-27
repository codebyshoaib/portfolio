"use client";

import { useEffect } from "react";
import { movedAnchor } from "@/lib/moved-anchors";

/** Sends old deep links (/#education, /#now, /#role-…) to their place on /about. */
export function ForwardOldAnchors() {
  useEffect(() => {
    const to = movedAnchor(window.location.hash);
    // A full load, so the browser itself scrolls to the section.
    if (to) window.location.replace(to);
  }, []);
  return null;
}
