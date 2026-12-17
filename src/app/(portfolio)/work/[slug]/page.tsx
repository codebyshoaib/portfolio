import { PortableText } from "@portabletext/react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { defineQuery } from "next-sanity";
import ChatWrapper from "@/components/chat/ChatWrapper";
import { portableTextComponents } from "@/components/PortableTextBody";
import { TWIN_PATH } from "@/lib/ask-twin";
import { sanityFetch } from "@/sanity/lib/live";

export const revalidate = 3600;

const CASE_STUDY_QUERY = defineQuery(`
  *[_type == "project" && featured == true && slug.current == $slug][0]{
    title,
    "slug": slug.current,
    tagline,
    metrics,
    liveUrl,
    githubUrl,
    body
  }
`);

interface PageProps {
  readonly params: Promise<{ readonly slug: string }>;
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const { data: p } = await sanityFetch({
    query: CASE_STUDY_QUERY,
    params: { slug },
  });
  if (!p?.title) return { title: "Case study not found" };
  return {
    title: `${p.title} — Shoaib Ud Din`,
    description: p.tagline ?? undefined,
    openGraph: {
      title: p.title,
      description: p.tagline ?? undefined,
      type: "article",
    },
    alternates: { canonical: `/work/${p.slug}` },
  };
}

export default async function CaseStudyPage({ params }: PageProps) {
  const { slug } = await params;
  const { data: p } = await sanityFetch({
    query: CASE_STUDY_QUERY,
    params: { slug },
  });
  if (!p?.title) notFound();

  // The twin's case study carries the twin itself, so the demo sits next to the evidence.
  const isTwin = `/work/${p.slug}` === TWIN_PATH;

  return (
    <main className="mx-auto max-w-3xl px-6 pt-14 pb-24 md:px-10 md:pt-20">
      <div className="chrome-bar">
        <span>shoaib /work</span>
        <span className="chrome-right">
          <Link href="/">HOME</Link>
          <Link href="/decisions">DECISIONS</Link>
          <Link href="/notes">NOTES</Link>
        </span>
      </div>

      <nav className="mt-10">
        <p className="breadcrumb">
          <Link href="/work" className="inline-flex items-center gap-2">
            <span aria-hidden>←</span>
            <span>/WORK</span>
          </Link>
        </p>
      </nav>

      {p.metrics && (
        <div className="mt-8">
          <span className="domain-tag">{p.metrics.toUpperCase()}</span>
        </div>
      )}
      <h1 className="editorial-title mt-6">{p.title}</h1>
      {p.tagline && <p className="editorial-lede mt-7">{p.tagline}</p>}

      {isTwin && (
        <section
          id="chat"
          aria-label="Chat with the AI twin"
          className="mt-12 h-[560px] overflow-hidden rounded-[10px] border border-border bg-background"
        >
          <ChatWrapper />
        </section>
      )}

      <article className="body-serif mt-14">
        <PortableText
          value={(p.body ?? []) as never}
          components={portableTextComponents}
        />
      </article>

      <footer className="mt-16 flex flex-wrap gap-6 border-t border-foreground/10 pt-6 font-mono text-[11px] uppercase tracking-[0.18em]">
        {p.liveUrl && (
          <a
            href={p.liveUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-brand"
          >
            Live ↗
          </a>
        )}
        {p.githubUrl && (
          <a
            href={p.githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-brand"
          >
            Code ↗
          </a>
        )}
        <Link href="/work" className="text-muted-foreground">
          All work
        </Link>
      </footer>
    </main>
  );
}
