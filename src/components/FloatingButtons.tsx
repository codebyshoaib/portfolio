import { ModeToggle } from "./ui/DarkModeToggle";

/** The theme button. Pages with a SiteHeader show it there instead (home.css). */
export function FloatingButtons() {
  return (
    <div className="floating-theme fixed bottom-6 right-6 z-40 w-14 h-14">
      <ModeToggle />
    </div>
  );
}
