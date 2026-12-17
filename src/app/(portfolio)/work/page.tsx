import type { Metadata } from "next";
import Link from "next/link";
import { defineQuery } from "next-sanity";
import { sanityFetch } from "@/sanity/lib/live";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "Work — Shoaib Ud Din",
  description:
    "Case studies, then everything else I've built: side projects, client work and experiments.",
  alternates: { canonical: "/work" },
};

const WORK_QUERY = defineQuery(`{
  "caseStudies": *[_type == "project" && featured == true] | order(order asc){
    title, "slug": slug.current, tagline, metrics
  },
  "other": *[_type == "project" && featured != true] | order(order asc){
    title, "slug": slug.current, tagline, liveUrl, githubUrl
  }
}`);

export default async function WorkIndexPage() {
  const { data } = await sanityFetch({ query: WORK_QUERY });
  const caseStudies = data?.caseStudies ?? [];
  const other = data?.other ?? [];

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

      <h1 className="editorial-title mt-10">Work</h1>
      <p className="editorial-lede mt-7">
        Four case studies with the numbers behind them, then the rest of what
        I've built.
      </p>

      <h2 className="breadcrumb mt-14">CASE STUDIES</h2>
      <ul className="mt-4 divide-y divide-foreground/10 border-y border-foreground/10">
        {caseStudies.map((p) => (
          <li key={p.slug}>
            <Link href={`/work/${p.slug}`} className="group block py-5">
              <span className="font-serif text-xl group-hover:text-brand transition-colors">
                {p.title}
              </span>
              {p.tagline && (
                <span className="mt-1 block text-muted-foreground">
                  {p.tagline}
                </span>
              )}
            </Link>
          </li>
        ))}
      </ul>

      {other.length > 0 && (
        <>
          <h2 className="breadcrumb mt-14">OTHER WORK</h2>
          <ul className="mt-4 divide-y divide-foreground/10 border-y border-foreground/10">
            {other.map((p) => {
              const href = p.liveUrl || p.githubUrl;
              return (
                <li
                  key={p.slug}
                  className="flex items-baseline justify-between gap-6 py-4"
                >
                  <span>
                    <span className="font-serif text-lg">{p.title}</span>
                    {p.tagline && (
                      <span className="ml-2 text-muted-foreground">
                        {p.tagline}
                      </span>
                    )}
                  </span>
                  {href && (
                    <a
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="shrink-0 font-mono text-[11px] uppercase tracking-[0.18em] text-brand hover:opacity-80"
                    >
                      {p.liveUrl ? "Live" : "Repo"} ↗
                    </a>
                  )}
                </li>
              );
            })}
          </ul>
        </>
      )}
    </main>
  );
}
