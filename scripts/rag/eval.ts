#!/usr/bin/env tsx

/**
 * Scores the AI twin against a fixed question set (eval-cases.json).
 *
 * Two checks per question:
 *   - retrieval: did any of the chunks the route would inject match `source`?
 *     Same k and per-document cap as the route, so this scores what visitors get.
 *   - answer: does the live /api/chat answer match every `expect` pattern?
 *
 * It exists because the twin broke twice in October 2026 (a retired Groq model,
 * a renamed Sanity field) and a visitor found both before any check did.
 *
 * Run:
 *   pnpm rag:eval                                   # against production
 *   EVAL_URL=http://localhost:3001 pnpm rag:eval    # against a local server
 *
 * Exits 1 below the pass bar, so CI fails when the twin regresses.
 */

import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createClient } from "@sanity/client";
import { CHAT_PROFILE_QUERY } from "../../src/lib/chat-profile-query";
import {
  MAX_CHUNKS_PER_DOC,
  RETRIEVE_K,
  retrieve,
} from "../../src/lib/rag/retrieve";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const EVAL_URL =
  process.env.EVAL_URL ?? "https://shoaib-fullstack-dev.vercel.app";
// The route allows 10 requests a minute per IP; 7 s apart stays under it.
const PACE_MS = Number(process.env.EVAL_PACE_MS ?? 7000);
const PASS_BAR = 0.8;

interface Case {
  readonly q: string;
  readonly expect: readonly string[];
  readonly source?: string;
  readonly refuse?: boolean;
}

interface Usage {
  readonly prompt_tokens?: number;
  readonly completion_tokens?: number;
}

/** Reads Groq's OpenAI-style SSE stream into the answer text and its usage. */
export function parseSse(raw: string): { text: string; usage: Usage | null } {
  let text = "";
  let usage: Usage | null = null;
  for (const line of raw.split("\n")) {
    if (!line.startsWith("data:")) continue;
    const payload = line.slice(5).trim();
    if (!payload || payload === "[DONE]") continue;
    try {
      const json = JSON.parse(payload);
      text += json.choices?.[0]?.delta?.content ?? "";
      usage = json.x_groq?.usage ?? json.usage ?? usage;
    } catch {
      // A partial line is not an answer; skip it rather than fail the case.
    }
  }
  return { text, usage };
}

export function matchesAll(text: string, patterns: readonly string[]) {
  // Models emit non-breaking spaces, curly quotes and non-breaking hyphens;
  // "Har\u00a0Aik" is still Har Aik and "don\u2019t" is still don't.
  const flat = text
    .replace(/\s+/g, " ")
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u2010\u2011]/g, "-");
  return patterns.every((p) => new RegExp(p, "i").test(flat));
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function main() {
  const cases = JSON.parse(
    await readFile(path.join(HERE, "eval-cases.json"), "utf-8"),
  ) as Case[];

  const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID;
  const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET;
  if (!projectId || !dataset)
    throw new Error("Sanity project/dataset env missing");
  const sanity = createClient({
    projectId,
    dataset,
    apiVersion: "2024-01-01",
    useCdn: true,
  });
  const profileData = await sanity.fetch(CHAT_PROFILE_QUERY);

  const rows = [];
  for (const [i, c] of cases.entries()) {
    const { chunks, reason } = await retrieve(
      c.q,
      RETRIEVE_K,
      MAX_CHUNKS_PER_DOC,
    );
    const retrievalHit = c.source
      ? chunks.some((ch) =>
          new RegExp(c.source as string, "i").test(`${ch.title} ${ch.text}`),
        )
      : null;

    const t0 = Date.now();
    const res = await fetch(`${EVAL_URL}/api/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        messages: [{ role: "user", content: c.q }],
        profileData,
      }),
    });
    const raw = await res.text();
    const ms = Date.now() - t0;
    const { text, usage } = res.ok ? parseSse(raw) : { text: "", usage: null };
    const answerOk = res.ok && matchesAll(text, c.expect);

    rows.push({
      q: c.q,
      status: res.status,
      retrievalHit,
      retrievalReason: reason ?? null,
      answerOk,
      ms,
      promptTokens: usage?.prompt_tokens ?? null,
      completionTokens: usage?.completion_tokens ?? null,
      answer: text.slice(0, 400),
    });
    console.log(
      `${answerOk ? "PASS" : "FAIL"}  ${retrievalHit === null ? "  -  " : retrievalHit ? "HIT  " : "MISS "} ${String(ms).padStart(5)}ms  ${c.q}`,
    );
    if (i < cases.length - 1) await sleep(PACE_MS);
  }

  const answered = rows.filter((r) => r.answerOk).length;
  const withSource = rows.filter((r) => r.retrievalHit !== null);
  const hits = withSource.filter((r) => r.retrievalHit).length;
  const tokens = rows.filter((r) => r.promptTokens !== null);
  const avg = (xs: number[]) =>
    xs.length ? Math.round(xs.reduce((a, b) => a + b, 0) / xs.length) : null;
  const summary = {
    ranAt: new Date().toISOString(),
    url: EVAL_URL,
    cases: rows.length,
    answerPass: answered,
    answerRate: answered / rows.length,
    retrievalCases: withSource.length,
    retrievalHits: hits,
    retrievalRate: withSource.length ? hits / withSource.length : null,
    medianMs: [...rows.map((r) => r.ms)].sort((a, b) => a - b)[
      Math.floor(rows.length / 2)
    ],
    avgPromptTokens: avg(tokens.map((r) => r.promptTokens as number)),
    avgCompletionTokens: avg(tokens.map((r) => r.completionTokens as number)),
  };
  await writeFile(
    path.join(HERE, "eval-results.json"),
    `${JSON.stringify({ summary, rows }, null, 2)}\n`,
  );
  console.log(`\n${JSON.stringify(summary, null, 2)}`);

  const failed =
    summary.answerRate < PASS_BAR ||
    (summary.retrievalRate !== null && summary.retrievalRate < PASS_BAR);
  if (failed) {
    console.error(`\nBelow the ${PASS_BAR * 100}% bar.`);
    process.exit(1);
  }
}

if (
  process.argv[1] &&
  path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  main().catch((err: unknown) => {
    console.error(err instanceof Error ? err.stack : String(err));
    process.exit(1);
  });
}
