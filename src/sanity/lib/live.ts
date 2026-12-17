import type { ClientReturn, QueryParams } from "@sanity/client";
import { draftMode } from "next/headers";
import { client } from "./client";

const token = process.env.SANITY_API_TOKEN;

// Plain fetch instead of next-sanity's defineLive: importing defineLive registers
// its live-events client (~50 KB gzip) on every page that fetches content, even
// with <SanityLive/> unrendered. Visitors get hourly-revalidated published
// content; draft mode reads drafts uncached and live-refreshes via DraftModeTools.
export async function sanityFetch<const Q extends string>({
  query,
  params = {},
}: {
  query: Q;
  params?: QueryParams;
}): Promise<{ data: ClientReturn<Q, unknown> }> {
  if ((await draftMode()).isEnabled) {
    // shortcut: always the "drafts" perspective, ignoring Presentation's release
    // cookie; read that cookie if content releases are ever used.
    const data = await client.fetch(query, params, {
      perspective: "drafts",
      useCdn: false,
      stega: true,
      token,
      cache: "no-store",
    });
    return { data };
  }
  const data = await client.fetch(query, params, {
    perspective: "published",
    stega: false,
    next: { revalidate: 3600, tags: ["sanity"] },
  });
  return { data };
}

// Props for next-sanity's live client, built on the server so draft mode can
// load that client lazily (see DraftModeTools) instead of shipping it to all.
export function liveProps() {
  const {
    projectId,
    dataset,
    apiHost,
    apiVersion,
    useProjectHostname,
    requestTagPrefix,
  } = client.config();
  return {
    projectId,
    dataset,
    apiHost,
    apiVersion,
    useProjectHostname,
    requestTagPrefix,
    token,
    draftModeEnabled: true,
    draftModePerspective: "drafts" as const,
    requestTag: undefined,
  };
}
