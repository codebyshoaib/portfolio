import { defineQuery } from "next-sanity";
import { Section, SectionHeader } from "@/components/sections/Section";
import { sanityFetch } from "@/sanity/lib/live";

const NOW_QUERY = defineQuery(`*[_type == "now"] | order(month desc)[0]{
  month,
  items,
  reading
}`);

export async function NowSection() {
  const { data: now } = await sanityFetch({ query: NOW_QUERY });
  if (!now?.items?.length) return null;

  const month = now.month
    ? new Date(now.month).toLocaleDateString("en-US", {
        month: "long",
        year: "numeric",
        timeZone: "UTC",
      })
    : null;

  return (
    <Section id="now">
      <SectionHeader
        eyebrow="Now"
        title="What I'm working on"
        description={month ? `Updated ${month}.` : undefined}
      />
      <ul className="max-w-[64ch] space-y-3 font-serif text-lg leading-relaxed">
        {now.items.map((item) => (
          <li key={item} className="flex gap-3">
            <span aria-hidden className="text-brand">
              —
            </span>
            <span>{item}</span>
          </li>
        ))}
      </ul>
      {now.reading && (
        <p className="mt-6 font-mono text-[13px] text-muted-foreground">
          Reading: {now.reading}
        </p>
      )}
    </Section>
  );
}
