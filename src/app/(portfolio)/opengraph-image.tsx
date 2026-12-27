import { ImageResponse } from "next/og";
import { defineQuery } from "next-sanity";
import { SITE_URL } from "@/lib/site";
import { client } from "@/sanity/lib/client";
import { urlFor } from "@/sanity/lib/image";

export const alt =
  "Shoaib Ud Din, forward deployed engineer (AI): I build AI tools for teachers and make them work on cheap phones and slow internet.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const revalidate = 3600;

const PORTRAIT_QUERY = defineQuery(
  `coalesce(*[_id == "singleton-profile"][0].profileImages[0], *[_id == "singleton-profile"][0].profileImage)`,
);

/* Flattened from the oklch tokens in globals.css and home.css: satori reads
 * neither oklch() nor custom properties. */
const GROUND = "#FBFDFD"; // --background (light)
const INK = "#0E1313"; // --foreground (light)
const SOFT = "#3C4646"; // --soft (light)
const BRAND = "#146A60"; // --brand (light)

const SITE_HOST = SITE_URL.replace(/^https?:\/\//, "");

/** The card shared for the home page, and for pages here without one of their own. */
export default async function Image() {
  // The card works without the photo, so a fetch failure must not break it.
  let portrait: string | null = null;
  try {
    const source = await client.fetch(PORTRAIT_QUERY, {}, { stega: false });
    if (source) {
      portrait = urlFor(source).width(600).height(600).format("jpg").url();
    }
  } catch (error) {
    console.error("[og] portrait fetch failed", error);
  }

  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        justifyContent: "space-between",
        background: GROUND,
        color: INK,
        borderLeft: `16px solid ${BRAND}`,
        padding: "64px 68px",
      }}
    >
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          width: portrait ? 700 : 1040,
        }}
      >
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", fontSize: 38, color: BRAND }}>
            Shoaib Ud Din
          </div>
          <div style={{ display: "flex", fontSize: 28, color: SOFT }}>
            Forward deployed engineer (AI)
          </div>
        </div>
        <div style={{ display: "flex", fontSize: 58, lineHeight: 1.15 }}>
          I build AI tools for teachers and make them work on cheap phones and
          slow internet.
        </div>
        <div style={{ display: "flex", fontSize: 26, color: SOFT }}>
          {SITE_HOST}
        </div>
      </div>
      {portrait && (
        // biome-ignore lint/performance/noImgElement: satori renders plain img only
        <img
          src={portrait}
          alt=""
          width={320}
          height={320}
          style={{ borderRadius: 24 }}
        />
      )}
    </div>,
    size,
  );
}
