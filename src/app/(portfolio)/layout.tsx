import type { Metadata } from "next";
import { Inter, Source_Serif_4 } from "next/font/google";
import "../globals.css";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { draftMode } from "next/headers";
import DraftModeTools from "@/components/DraftModeTools";
import { FloatingButtons } from "@/components/FloatingButtons";
import { ScrollDepthTracker } from "@/components/ScrollDepthTracker";
import { ScrollToTop } from "@/components/ScrollToTop";
import { ThemeProvider } from "@/components/ThemeProvider";
import { SITE_URL } from "@/lib/site";
import { liveProps } from "@/sanity/lib/live";

// Source Serif 4 — editorial display face for headings (replaces Space Grotesk).
// Carries the "senior editorial" identity shared with /decisions.
const sourceSerif = Source_Serif_4({
  variable: "--font-serif",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

// Italics appear only in /decisions, /notes and /work. Declared on its own so the
// file is fetched when a page draws italic text, not preloaded on every page
// (50 KB). It shares the family name above, so CSS needs no second font stack.
const sourceSerifItalic = Source_Serif_4({
  variable: "--font-serif-italic",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: "italic",
  display: "swap",
  preload: false,
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  display: "swap",
});

const DESCRIPTION =
  "Forward deployed engineer in Islamabad. I build AI tools for teachers and make them work on cheap phones and slow internet. Open to remote work.";

export const metadata: Metadata = {
  // Every relative URL in metadata — above all the file-based opengraph-image
  // routes — resolves against this. Without it Next falls back to
  // http://localhost:3000 (or a per-deploy Vercel preview host) and shared links
  // point at nothing.
  // NOTE: this is the `(portfolio)` GROUP root, not the app root — there is no
  // src/app/layout.tsx, and /dashboard and (sanity) each have their own.
  // Anything added outside this group needs its own metadataBase.
  metadataBase: new URL(SITE_URL),
  title: "Shoaib Ud Din — Forward Deployed Engineer (AI) · Islamabad · Remote",
  description: DESCRIPTION,
  keywords: [
    "Shoaib Ud Din",
    "Forward Deployed Engineer",
    "AI Engineer",
    "Django",
    "Next.js",
    "React",
    "TypeScript",
    "RAG",
    "Islamabad",
    "Remote",
  ],
  authors: [{ name: "Shoaib Ud Din", url: SITE_URL }],
  creator: "Shoaib Ud Din",
  publisher: "Shoaib Ud Din",
  openGraph: {
    title: "Shoaib Ud Din — Forward Deployed Engineer (AI)",
    description: DESCRIPTION,
    url: SITE_URL,
  },
  icons: {
    icon: [
      { url: "/favicon-16x16.png", sizes: "16x16", type: "image/png" },
      { url: "/favicon-32x32.png", sizes: "32x32", type: "image/png" },
      { url: "/favicon.ico", sizes: "any" },
    ],
    apple: [
      { url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
    ],
    other: [
      {
        rel: "android-chrome-192x192",
        url: "/android-chrome-192x192.png",
        sizes: "192x192",
        type: "image/png",
      },
      {
        rel: "android-chrome-512x512",
        url: "/android-chrome-512x512.png",
        sizes: "512x512",
        type: "image/png",
      },
    ],
  },
  manifest: "/site.webmanifest",
  alternates: {
    canonical: SITE_URL,
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${sourceSerif.variable} ${sourceSerifItalic.variable} ${inter.variable} antialiased`}
      >
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          {children}
          <FloatingButtons />
          <ScrollToTop />

          {/* Live preview is for editing only; visitors get the hourly ISR page. */}
          {(await draftMode()).isEnabled && (
            <DraftModeTools live={liveProps()} />
          )}
        </ThemeProvider>
        <ScrollDepthTracker />
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
