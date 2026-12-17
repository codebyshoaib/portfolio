import { Suspense } from "react";
import { ContactSection } from "./sections/ContactSection";
import { DecisionsSection } from "./sections/DecisionsSection";
import { EducationSection } from "./sections/EducationSection";
import { ExperienceSection } from "./sections/ExperienceSection";
import HeroSection from "./sections/HeroSection";
import { NowSection } from "./sections/NowSection";
import { OpenSourceSection } from "./sections/OpenSourceSection";
import { ProjectsSection } from "./sections/ProjectsSection";

// Loading skeleton component
function SectionSkeleton() {
  return (
    <div className="py-20 px-6 animate-pulse">
      <div className="container mx-auto max-w-7xl">
        <div className="h-12 bg-muted rounded w-1/3 mb-8 mx-auto" />
        <div className="h-6 bg-muted rounded w-2/3 mb-12 mx-auto" />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-64 bg-muted rounded-xl" />
          ))}
        </div>
      </div>
    </div>
  );
}

function PortfolioContent() {
  // Order is the 30-second scan: claim, proof, record, writing, then contact.
  const sections = [
    ["work", ProjectsSection],
    ["experience", ExperienceSection],
    ["open-source", OpenSourceSection],
    ["writing", DecisionsSection],
    ["now", NowSection],
    ["education", EducationSection],
    ["contact", ContactSection],
  ] as const;
  return (
    <>
      <Suspense fallback={<SectionSkeleton />}>
        <HeroSection />
      </Suspense>
      {sections.map(([key, S]) => (
        <Suspense key={key} fallback={<SectionSkeleton />}>
          <S />
        </Suspense>
      ))}
    </>
  );
}

export default PortfolioContent;
