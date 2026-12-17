"use client";

import SanityLive, {
  type SanityLiveProps,
} from "next-sanity/live/client-components/live";
import { VisualEditing } from "next-sanity/visual-editing";
import { DisableDraftMode } from "./DisableDraftMode";

export default function DraftModeClientTools({
  live,
}: {
  live: SanityLiveProps;
}) {
  return (
    <>
      <SanityLive {...live} />
      <VisualEditing />
      <DisableDraftMode />
    </>
  );
}
