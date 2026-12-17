import Link from "next/link";
import { defineQuery } from "next-sanity";
import { Section, SectionHeader } from "@/components/sections/Section";
import { sanityFetch } from "@/sanity/lib/live";

interface DecisionCard {
  slug: string | null;
  title: string | null;
  summary: string | null;
  status: string | null;
  impact: string | null;
  domain: string | null;
  tags: (string | null)[] | null;
}

const DECISIONS_HOME_QUERY = defineQuery(`
  *[_type == "decision" && published == true] | order(date desc)[0...3]{
    "slug": slug.current,
    title,
    summary,
    status,
    impact,
    domain,
    tags
  }
`);

const NOTES_HOME_QUERY = defineQuery(`
  *[_type == "note" && published == true] | order(date desc)[0...3]{
    "slug": slug.current,
    title,
    date
  }
`);

export async function DecisionsSection() {
  const [{ data }, { data: notesData }] = await Promise.all([
    sanityFetch({ query: DECISIONS_HOME_QUERY }),
    sanityFetch({ query: NOTES_HOME_QUERY }),
  ]);
  const decisions = (data ?? []) as DecisionCard[];
  const notes = notesData ?? [];

  if (decisions.length === 0 && notes.length === 0) {
    return null;
  }

  return (
    <Section id="decisions">
      <SectionHeader
        eyebrow="Writing"
        title="What I chose, and the bill it ran up"
        description="A public log of engineering decisions made under real constraints — the call, the alternatives I rejected, and the trade-off I accepted."
        action={
          <Link
            href="/decisions"
            className="font-mono text-[11px] uppercase tracking-[0.18em] text-brand hover:opacity-80 whitespace-nowrap"
          >
            All decisions →
          </Link>
        }
      />

      <div className="space-y-5">
        {decisions.map((d) => {
          const domain =
            d.domain?.toUpperCase() ||
            d.tags?.find(Boolean)?.toUpperCase() ||
            null;
          return (
            <Link
              key={d.slug}
              href={`/decisions/${d.slug}`}
              className="group block rounded-[10px] border border-border bg-card p-6 transition-colors hover:border-foreground/25"
            >
              <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] uppercase tracking-[0.18em] text-muted-foreground">
                <span className="border border-border rounded px-2 py-0.5">
                  {(d.status ?? "accepted").toUpperCase()}
                </span>
                {d.impact && (
                  <span className="border border-border rounded px-2 py-0.5">
                    Impact · {d.impact}
                  </span>
                )}
                {domain && <span className="ml-auto text-brand">{domain}</span>}
              </div>

              <h3 className="mt-4 font-serif text-lg font-semibold group-hover:text-brand transition-colors">
                {d.title || "Untitled decision"}
              </h3>

              {d.summary && (
                <p className="mt-2 text-muted-foreground leading-relaxed line-clamp-3">
                  {d.summary}
                </p>
              )}

              <span className="mt-4 inline-block font-mono text-[11px] uppercase tracking-[0.18em] text-brand">
                Read →
              </span>
            </Link>
          );
        })}
      </div>

      {notes.length > 0 && (
        <div className="mt-10">
          <div className="mb-3 flex items-baseline justify-between gap-4">
            <h3 className="font-mono text-[11px] uppercase tracking-[0.18em] text-muted-foreground">
              Notes
            </h3>
            <Link
              href="/notes"
              className="font-mono text-[11px] uppercase tracking-[0.18em] text-brand hover:opacity-80"
            >
              All notes →
            </Link>
          </div>
          <ul className="divide-y divide-border border-y border-border">
            {notes.map((n) => (
              <li key={n.slug}>
                <Link
                  href={`/notes/${n.slug}`}
                  className="group flex items-baseline justify-between gap-6 py-3"
                >
                  <span className="font-serif text-lg group-hover:text-brand transition-colors">
                    {n.title}
                  </span>
                  <span className="shrink-0 font-mono text-[12px] text-muted-foreground">
                    {n.date}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </Section>
  );
}
