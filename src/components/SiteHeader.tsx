import { calBookingUrl } from "@/lib/cal";
import { ModeToggle } from "./ui/DarkModeToggle";

/** Name and main links, on the home page and /about. */
export function SiteHeader({
  cvUrl,
  calLink,
  current,
}: {
  cvUrl?: string | null;
  calLink?: string | null;
  current?: "home" | "about";
}) {
  const at = (hash: string) => (current === "home" ? hash : `/${hash}`);
  return (
    <header className="site-top">
      <div className="wrap">
        {current === "home" ? (
          <b className="site-name">Shoaib Ud Din</b>
        ) : (
          <a className="site-name" href="/">
            Shoaib Ud Din
          </a>
        )}
        <nav aria-label="Main">
          <ul>
            <li className="wide">
              <a href={at("#work")}>Work</a>
            </li>
            <li className="wide">
              <a href={at("#experience")}>Jobs</a>
            </li>
            <li className="wide">
              <a href={at("#open-source")}>Open source</a>
            </li>
            <li className="wide">
              <a href={at("#decisions")}>Writing</a>
            </li>
            <li>
              <a
                href="/about"
                aria-current={current === "about" ? "page" : undefined}
              >
                About
              </a>
            </li>
            {cvUrl && (
              <li>
                <a href={cvUrl}>CV</a>
              </li>
            )}
            {calLink && (
              <li>
                <a
                  href={calBookingUrl(calLink)}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Book a call
                </a>
              </li>
            )}
            <li>
              <ModeToggle className="theme-button" />
            </li>
          </ul>
        </nav>
      </div>
    </header>
  );
}
