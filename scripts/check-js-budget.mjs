#!/usr/bin/env node
/**
 * Fails the build when the homepage ships more JavaScript than the budget.
 *
 * Reads the prerendered homepage HTML, sums the gzip size of every script it
 * loads, and exits 1 over BUDGET_KB. It runs inside `pnpm build`, which is what
 * every Vercel deploy runs, so a heavy page cannot reach production unnoticed.
 * (The site had drifted to ~1.25 MB of JS before this check existed.)
 */
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { gzipSync } from "node:zlib";

const BUDGET_KB = Number(process.env.JS_BUDGET_KB ?? 200);
const ROOT = process.cwd();
const HTML = path.join(ROOT, ".next/server/app/index.html");

export function scriptSrcs(html) {
  return [...html.matchAll(/<script[^>]+src="([^"]+)"/g)]
    .map((m) => m[1])
    .filter((src) => src.startsWith("/_next/"));
}

function main() {
  if (!existsSync(HTML)) {
    // shortcut: only the prerendered homepage is measured; if it stops being
    // static (e.g. it reads cookies), move this check to a `next start` + fetch.
    console.error(`js-budget: ${HTML} not found, homepage is not prerendered`);
    process.exit(1);
  }
  const srcs = [...new Set(scriptSrcs(readFileSync(HTML, "utf-8")))];
  let total = 0;
  const rows = srcs.map((src) => {
    const file = path.join(
      ROOT,
      ".next",
      src.replace(/^\/_next\//, "").split("?")[0],
    );
    const kb = existsSync(file)
      ? gzipSync(readFileSync(file)).length / 1024
      : 0;
    total += kb;
    return { src, kb };
  });
  rows.sort((a, b) => b.kb - a.kb);
  for (const r of rows.slice(0, 8)) {
    console.log(`  ${r.kb.toFixed(1).padStart(7)} KB  ${r.src}`);
  }
  const verdict = total <= BUDGET_KB ? "ok" : "OVER BUDGET";
  console.log(
    `js-budget: homepage loads ${srcs.length} scripts, ${total.toFixed(1)} KB gzip (budget ${BUDGET_KB} KB) ${verdict}`,
  );
  if (total > BUDGET_KB) process.exit(1);
}

if (import.meta.url === `file://${process.argv[1]}`) main();
