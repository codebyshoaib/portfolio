"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { useEffect, useState } from "react";

const buttonStyles = `relative w-14 h-14 rounded-full
  bg-background border border-border
  shadow-sm hover:shadow-md
  transition-all duration-200
  hover:scale-105
  flex items-center justify-center
  backdrop-blur-sm
  hover:bg-accent/50`;

// One button that flips light/dark. The old system/light/dark dropdown pulled a
// Radix menu into every page for a choice the OS default already makes.
export function ModeToggle({
  className = buttonStyles,
}: {
  className?: string;
}) {
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  // resolvedTheme is unknown on the server; render a placeholder until mounted.
  useEffect(() => {
    setMounted(true);
  }, []);

  const dark = mounted && resolvedTheme === "dark";
  return (
    <button
      type="button"
      className={className}
      aria-label={dark ? "Switch to light theme" : "Switch to dark theme"}
      disabled={!mounted}
      onClick={() => setTheme(dark ? "light" : "dark")}
    >
      {dark ? (
        <Moon className="h-5 w-5 text-foreground/80" />
      ) : (
        <Sun className="h-5 w-5 text-foreground/80" />
      )}
    </button>
  );
}
