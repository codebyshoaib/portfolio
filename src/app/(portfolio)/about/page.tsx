import type { Metadata } from "next";
import { defineQuery } from "next-sanity";
import { SiteHeader } from "@/components/SiteHeader";
import { ContactSection } from "@/components/sections/ContactSection";
import { EducationSection } from "@/components/sections/EducationSection";
import { ExperienceSection } from "@/components/sections/ExperienceSection";
import { NowSection } from "@/components/sections/NowSection";
import { OpenSourceSection } from "@/components/sections/OpenSourceSection";
import { cvDownloadUrl } from "@/lib/cv";
import { AVAILABILITY } from "@/lib/home-content";
import { SITE_URL } from "@/lib/site";
import { sanityFetch } from "@/sanity/lib/live";
import "../home.css";

export const revalidate = 3600;

const TITLE = "About — Shoaib Ud Din";
const DESCRIPTION =
  "Every job in detail, education, what I'm doing now, all my open source work, and how to reach me.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: `${SITE_URL}/about`,
  },
  alternates: { canonical: "/about" },
};

const ABOUT_QUERY = defineQuery(`{
  "profile": *[_id == "singleton-profile"][0]{ shortBio, calLink },
  "cvUrl": *[_type == "resume"] | order(isActive desc, uploadDate desc)[0].resumeFile.asset->url
}`);

export default async function AboutPage() {
  const { data } = await sanityFetch({ query: ABOUT_QUERY });

  // home.css styles only the header and the title here. The sections below keep the
  // site's own Section styling, so they sit outside .home-root.
  return (
    <>
      <div className="home-root about">
        <a className="skip-link" href="#experience">
          Skip to my jobs
        </a>
        <SiteHeader
          current="about"
          cvUrl={cvDownloadUrl(data?.cvUrl)}
          calLink={data?.profile?.calLink}
        />
      </div>
      <main>
        <div className="home-root about">
          <div className="wrap about-head">
            <h1>About me</h1>
            {data?.profile?.shortBio && (
              <p className="hero-bio">{data.profile.shortBio}</p>
            )}
            <p className="hero-open">{AVAILABILITY}</p>
          </div>
        </div>
        <ExperienceSection />
        <OpenSourceSection />
        <NowSection />
        <EducationSection />
        <ContactSection />
      </main>
    </>
  );
}
