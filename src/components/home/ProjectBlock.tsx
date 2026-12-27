import Link from "next/link";
import type { ReactNode } from "react";
import type { ProjectCopy } from "@/lib/home-content";

/** One full-width project: its number, something to try, and three short answers. */
export function ProjectBlock({
  copy,
  className = "",
  afterResult,
  children,
}: {
  copy: ProjectCopy;
  className?: string;
  /** Follows the result text, e.g. a pull request link and its state. */
  afterResult?: ReactNode;
  children: ReactNode;
}) {
  return (
    <article id={copy.slug} className={`project ${className}`}>
      <div className="wrap">
        <div className="project-head">
          <p className="project-number">
            {copy.number}
            <span>{copy.numberLabel}</span>
          </p>
          <h3>{copy.title}</h3>
        </div>
        {children}
        <p className="project-note">{copy.note}</p>
        <div className="story">
          <div>
            <h4>Problem</h4>
            <p>{copy.problem}</p>
          </div>
          <div>
            <h4>What I did</h4>
            <p>{copy.did}</p>
          </div>
          <div>
            <h4>Result</h4>
            <p>
              {copy.result}
              {afterResult}
            </p>
          </div>
        </div>
        <p className="project-more">
          <Link href={`/work/${copy.slug}`}>{copy.link}</Link>
        </p>
      </div>
    </article>
  );
}
