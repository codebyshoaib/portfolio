import Link from "next/link";
import { defineQuery } from "next-sanity";
import { Section, SectionHeader } from "@/components/sections/Section";
import { sanityFetch } from "@/sanity/lib/live";

// Featured projects are the case studies; everything else lives on /work.
const CASE_STUDIES_QUERY =
  defineQuery(`*[_type == "project" && featured == true] | order(order asc)[0...4]{
  title,
  "slug": slug.current,
  tagline,
  metrics,
  category
}`);

export async function ProjectsSection() {
  const { data: projects } = await sanityFetch({ query: CASE_STUDIES_QUERY });
  if (!projects?.length) return null;

  return (
    <Section id="work">
      <SectionHeader
        eyebrow="Work"
        title="Case studies"
        description="What I built, what it took, and what I'd do differently."
        action={
          <Link
            href="/work"
            className="font-mono text-[11px] uppercase tracking-[0.18em] text-brand hover:opacity-80 whitespace-nowrap"
          >
            Other work →
          </Link>
        }
      />

      <div className="grid gap-5 sm:grid-cols-2">
        {projects.map((p) => (
          <Link
            key={p.slug}
            href={`/work/${p.slug}`}
            className="group flex flex-col rounded-[10px] border border-border bg-card p-6 transition-colors hover:border-foreground/25"
          >
            {p.metrics && (
              <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-brand">
                {p.metrics}
              </span>
            )}
            <h3 className="mt-3 font-serif text-xl font-semibold group-hover:text-brand transition-colors">
              {p.title}
            </h3>
            {p.tagline && (
              <p className="mt-2 flex-1 text-muted-foreground leading-relaxed">
                {p.tagline}
              </p>
            )}
            <span className="mt-5 font-mono text-[11px] uppercase tracking-[0.18em] text-brand">
              Read the case study →
            </span>
          </Link>
        ))}
      </div>
    </Section>
  );
}
