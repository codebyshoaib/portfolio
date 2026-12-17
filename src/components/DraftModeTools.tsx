"use client";

import dynamic from "next/dynamic";
import type { SanityLiveProps } from "next-sanity/live/client-components/live";

// next/dynamic in a client component keeps Sanity's visual-editing overlay and
// live-events client out of the page's preloaded chunks: they download only
// when draft mode renders this. (A server-side `await import()` did not help:
// its client references were still registered and preloaded for every visitor.)
const Tools = dynamic(() => import("./DraftModeClientTools"), { ssr: false });

export default function DraftModeTools({ live }: { live: SanityLiveProps }) {
  return <Tools live={live} />;
}
