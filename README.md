# shoaib-fullstack-dev.vercel.app

My website: case studies, a log of technical decisions, and a chatbot that answers questions about my work.

Live at https://shoaib-fullstack-dev.vercel.app

## The chatbot

The first version put my whole portfolio into the prompt on every message. That was 4,397 tokens, and the second question always hit the rate limit. Now it finds the few passages that fit the question and sends only those.

1. Case studies, decisions, notes and my profile are split into chunks. Each chunk starts with the title of the document it came from.
2. Chunks and questions are embedded with Jina (`jina-embeddings-v3`).
3. The best 6 chunks, at most 2 from one document, go into the prompt. The model runs on Groq.
4. If nothing is relevant enough, or retrieval fails, it uses a short fixed prompt instead of showing an error.

The code is in [`src/lib/rag`](src/lib/rag). The vectors are in a JSON file, because about 100 chunks don't need a database.

## Testing it

`pnpm rag:eval` asks the chatbot 20 questions and checks each answer. For 10 of them it also checks that the right document was found.

The last saved run, from 17 December 2026, got 19 of 20 answers right and found the right document 10 times out of 10. The questions are in [`eval-cases.json`](scripts/rag/eval-cases.json) and every answer is in [`eval-results.json`](scripts/rag/eval-results.json).

`pnpm test` runs the unit tests.

## Run it

You need Node, pnpm, and accounts with Sanity, Groq, Jina and Cloudflare Turnstile (free tiers are enough).

```bash
pnpm install
pnpm dev
```

Put these in `.env.local` first:

```
NEXT_PUBLIC_SANITY_PROJECT_ID=
NEXT_PUBLIC_SANITY_DATASET=
GROQ_API_KEY=
JINA_API_KEY=
NEXT_PUBLIC_TURNSTILE_SITE_KEY=
TURNSTILE_SECRET_KEY=
```

The pages read their content from Sanity, so with an empty Sanity project the home page is blank. The project texts and figures on the home page are in [`home-content.ts`](src/lib/home-content.ts).

## Built with

Next.js, TypeScript, Sanity and Tailwind CSS. Hosted on Vercel.
