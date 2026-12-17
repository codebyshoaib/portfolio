"use client";

import dynamic from "next/dynamic";
import { useState } from "react";

// The form brings Turnstile and its validation (~70 KB gzip). Most visitors use
// the email link, so the form's code loads only when someone asks for it.
const ContactForm = dynamic(
  () => import("./ContactForm").then((m) => m.ContactForm),
  {
    ssr: false,
    loading: () => <p className="text-muted-foreground">Loading…</p>,
  },
);

export function ContactFormLoader() {
  const [open, setOpen] = useState(false);
  if (open) return <ContactForm />;
  return (
    <div>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="rounded-md border border-border px-4 py-2 text-sm transition-colors hover:border-foreground/25"
      >
        Write a message here
      </button>
      <p className="mt-2 text-sm text-muted-foreground">
        Or email me directly; it reaches the same inbox.
      </p>
    </div>
  );
}
