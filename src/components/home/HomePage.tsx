import Link from "next/link";
import { defineQuery } from "next-sanity";
import { calBookingUrl } from "@/lib/cal";
import { cvDownloadUrl } from "@/lib/cv";
import {
  AVAILABILITY,
  BIO,
  CAPACITOR_PR,
  CRASH,
  EXAM,
  JOB_LINES,
  MORE_LINKS,
  OPEN_SOURCE_PICKS,
  ROLE_LINE,
  VARYS,
} from "@/lib/home-content";
import { urlFor } from "@/sanity/lib/image";
import { sanityFetch } from "@/sanity/lib/live";
import { Portrait } from "../Portrait";
import { SiteHeader } from "../SiteHeader";
import { CrashDemo } from "./CrashDemo";
import { ExamDemo } from "./ExamDemo";
import { ForwardOldAnchors } from "./ForwardOldAnchors";
import { ProjectBlock } from "./ProjectBlock";
import { VarysDemo } from "./VarysDemo";

const HOME_QUERY = defineQuery(`{
  "profile": *[_id == "singleton-profile"][0]{
    firstName,
    lastName,
    headlineStaticText,
    email,
    socialLinks,
    calLink,
    "portrait": coalesce(profileImages[0], profileImage)
  },
  "cvUrl": *[_type == "resume"] | order(isActive desc, uploadDate desc)[0].resumeFile.asset->url,
  "jobs": *[_type == "experience"] | order(startDate desc){
    company,
    position,
    startDate,
    endDate,
    current
  }
}`);

const monthYear = (iso: string) =>
  new Date(iso).toLocaleDateString("en-US", {
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });

export default async function HomePage() {
  const { data } = await sanityFetch({ query: HOME_QUERY });
  const profile = data?.profile;
  if (!profile) return null;

  const { email, calLink, socialLinks } = profile;
  const name = `${profile.firstName} ${profile.lastName}`;
  const cvUrl = cvDownloadUrl(data.cvUrl);

  const bookACall = (className: string) =>
    calLink && (
      <a
        className={className}
        href={calBookingUrl(calLink)}
        target="_blank"
        rel="noopener noreferrer"
      >
        Book a call
      </a>
    );
  const downloadCv = cvUrl && (
    <a className="btn" href={cvUrl}>
      Download my CV
    </a>
  );

  return (
    <div className="home-root">
      <ForwardOldAnchors />
      <a className="skip-link" href="#work">
        Skip to my work
      </a>
      <SiteHeader current="home" cvUrl={cvUrl} calLink={calLink} />

      <main>
        <section id="home" className="hero">
          <div className="wrap">
            <div className="hero-who">
              {profile.portrait && (
                <Portrait
                  src={urlFor(profile.portrait).width(680).height(680).url()}
                  alt={profile.portrait.alt || name}
                  sizes="(min-width: 940px) 310px, 92px"
                />
              )}
              <p>{ROLE_LINE}</p>
            </div>
            <div className="hero-text">
              <h1>{profile.headlineStaticText || name}</h1>
              <p className="hero-bio">{BIO}</p>
              <div className="actions">
                <a className="btn btn-main" href="#work">
                  See my work
                </a>
                {bookACall("btn")}
                {downloadCv}
              </div>
              <p className="hero-open">
                {AVAILABILITY} <span>I’m in Islamabad, UTC+5.</span>
              </p>
            </div>
          </div>
        </section>

        <section id="work" aria-labelledby="work-title">
          <div className="wrap work-head">
            <h2 id="work-title">Three things I built. Try them.</h2>
          </div>
          <ProjectBlock copy={EXAM}>
            <ExamDemo />
          </ProjectBlock>
          <ProjectBlock
            copy={CRASH}
            className="project-deep"
            afterResult={
              <>
                {" "}
                <a
                  href={CAPACITOR_PR}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  pull request #8533
                </a>
                , still open and waiting for review.
              </>
            }
          >
            <CrashDemo />
          </ProjectBlock>
          <ProjectBlock copy={VARYS}>
            <VarysDemo />
          </ProjectBlock>
        </section>

        <section id="experience" className="block">
          <div className="wrap">
            <h2>Jobs</h2>
            <div>
              <ul className="rows jobs">
                {(data.jobs ?? []).map((job) => (
                  <li key={`${job.company}-${job.startDate}`}>
                    <h3>
                      {job.position}, {job.company}
                    </h3>
                    {job.startDate && (
                      <p className="row-fact">
                        {monthYear(job.startDate)} to{" "}
                        {job.current || !job.endDate
                          ? "now"
                          : monthYear(job.endDate)}
                      </p>
                    )}
                    {job.company && JOB_LINES[job.company] && (
                      <p>{JOB_LINES[job.company]}</p>
                    )}
                  </li>
                ))}
              </ul>
              <p className="block-more">
                <Link href="/about#experience">Every job in detail</Link>
              </p>
            </div>
          </div>
        </section>

        <section id="open-source" className="block">
          <div className="wrap">
            <h2>Open source</h2>
            <div>
              <ul className="rows">
                {OPEN_SOURCE_PICKS.map((p) => (
                  <li key={p.name}>
                    <h3>
                      <a
                        href={p.href}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        {p.name}
                      </a>
                    </h3>
                    <p>{p.text}</p>
                    <p className="row-fact">{p.state}</p>
                  </li>
                ))}
              </ul>
              <p className="block-more">
                <Link href="/about#open-source">All my open source work</Link>
              </p>
            </div>
          </div>
        </section>

        <section id="decisions" className="block">
          <div className="wrap">
            <h2>More to read and try</h2>
            <ul className="rows">
              {MORE_LINKS.map((l) => (
                <li key={l.href}>
                  <h3>
                    <Link href={l.href}>{l.title}</Link>
                  </h3>
                  <p>{l.text}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </main>

      <footer id="contact" className="site-end">
        <div className="wrap">
          <h2>Get in touch</h2>
          {email && (
            <a className="end-mail" href={`mailto:${email}`}>
              {email}
            </a>
          )}
          <p>Email is fastest. I’m open to remote roles.</p>
          <div className="actions">
            {bookACall("btn btn-main")}
            {downloadCv}
          </div>
          <nav className="end-links" aria-label="Elsewhere">
            {socialLinks?.github && (
              <a
                href={socialLinks.github}
                target="_blank"
                rel="noopener noreferrer"
              >
                GitHub
              </a>
            )}
            {socialLinks?.linkedin && (
              <a
                href={socialLinks.linkedin}
                target="_blank"
                rel="noopener noreferrer"
              >
                LinkedIn
              </a>
            )}
            <Link href="/about#contact">Contact form</Link>
          </nav>
        </div>
      </footer>
    </div>
  );
}
