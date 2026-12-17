import { ModeToggle } from "./ui/DarkModeToggle";

export function FloatingButtons() {
  return (
    <div className="fixed bottom-6 right-6 z-40 w-14 h-14">
      <ModeToggle />
    </div>
  );
}
