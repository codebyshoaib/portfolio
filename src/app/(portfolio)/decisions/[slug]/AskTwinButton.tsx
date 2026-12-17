"use client";

import { useRouter } from "next/navigation";
import {
  dispatchAskTwin,
  seedPromptForDecision,
  TWIN_PATH,
} from "@/lib/ask-twin";

/**
 * Hands the current decision to the AI twin: opens its page and seeds
 * its input with a question about this ADR. It stops at seeding — the visitor
 * presses send. That keeps the interaction honest (nothing fires off a request
 * they didn't ask for) and sidesteps a setState race, since Chat's submit
 * handler reads from state that would not have flushed yet.
 *
 * The label sits in the reading voice, not the 11px uppercase mono register this
 * surface reserves for non-interactive metadata — the page's only action
 * shouldn't read as a caption with a box round it. The line beneath says what
 * pressing it actually does, because the label alone discloses none of it.
 */
export function AskTwinButton({ title }: { readonly title: string }) {
  const router = useRouter();

  const handleClick = () => {
    // Park first: client-side navigation keeps the module alive, so the twin
    // page's Chat drains the prompt on mount (see lib/ask-twin.ts).
    dispatchAskTwin(seedPromptForDecision(title));
    router.push(`${TWIN_PATH}#chat`);
  };

  return (
    <button type="button" className="ask-twin" onClick={handleClick}>
      <span className="ask-twin-label">
        Ask my AI twin about this decision
        <span aria-hidden> →</span>
      </span>
      <span className="ask-twin-hint">
        Opens the twin with the question pre-typed. You press send.
      </span>
    </button>
  );
}
