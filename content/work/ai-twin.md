---
title: "AI twin: retrieval over my own career"
slug: "ai-twin"
summary: "A chat that answers questions about my work from my CV, case studies and decision log, with a 20-question eval that keeps it honest."
metrics: "19/20 eval answers correct"
category: "ai-ml"
githubUrl: "https://github.com/codebyshoaib/portfolio/tree/main/src/lib/rag"
order: 3
---

## The bug that started it

The first version pasted my whole portfolio into the system prompt on every turn: every job, project, skill and decision, whether or not the question touched them. That was 4,397 prompt tokens per request.

Groq's free tier allows 6,000 tokens a minute. The first question fit. The second always pushed the minute over the limit, Groq returned a 429, the route turned it into a generic 500, and the visitor saw "Sorry, I encountered an error." on their second question, every time.

Trimming the prompt to 1,406 tokens stopped the crash. Retrieval is the structural version of the same fix: send the handful of passages that answer this question, and stay flat as the corpus grows.

## How it works

Decisions, notes, case studies and the Sanity profile (jobs, projects, skills, education) are split into chunks and embedded with Jina (`jina-embeddings-v3`, 512 dimensions). A question is embedded the same way, scored against every chunk, and the top 6 (at most 2 per document) go into the prompt. The model is `openai/gpt-oss-120b` on Groq.

Three choices carry most of the quality:

- **Chunks follow meaning, not character counts.** A decision's trade-offs section is a complete answer to "what did that cost you?", so it is one chunk. A fixed 500-character window would split a trade-off from the decision it belongs to.
- **Every chunk starts with its document's title.** "Weaker on open-ended reasoning." embeds close to every other trade-off in the corpus. With the title attached, it lands near questions about that decision.
- **The vector store is a JSON file scanned in a loop.** At about 100 chunks, a hosted vector database would add a network hop and an outage to lose to a scan that takes microseconds. I'll revisit it around 10,000 chunks.

Retrieval never throws. No index, no API key, or nothing above the relevance floor (0.30 cosine) falls back to a short static prompt, so the twin answers at summary level instead of showing an error.

## What broke after launch

- **Groq retired the model.** `llama-3.3-70b-versatile` was retired in October 2026 and the chat stopped answering. It now runs on `openai/gpt-oss-120b`.
- **The twin didn't know my job title.** The prompt builder read the title from a field that doesn't exist on the experience document. The data was right; the code asked for the wrong name. It now reads `position`.
- **Second turns failed on long answers.** Message validation capped every message at 500 characters, including the twin's own replies replayed by the browser. The cap now applies to visitor messages only.

None of these showed up as errors in a dashboard. A visitor would have seen a wrong or empty answer, which is why the eval below exists.

## The eval

Twenty questions a recruiter or engineer might ask, each with the patterns a correct answer must contain and, for ten of them, the document retrieval must find. It runs with one command, `pnpm rag:eval`, against any deployment of the site.

The first run against production scored **15 of 20**. The twin:

- answered "Pepperoni" when asked for my favourite pizza topping,
- described Varys as the Game of Thrones character instead of my orchestrator,
- said it didn't have my education or my email, both of which are public on this site.

All three had one cause: the model filled gaps from general knowledge, and the prompt never gave it my education or contact details. The fix was one grounding rule ("never answer a question about yourself from general knowledge") plus those two facts in the prompt.

The fifth failure was the eval's own: the model writes non-breaking spaces, so "Har Aik" didn't match a plain-text pattern. The rerun found the same bug with a curly apostrophe in "don't". The matcher now normalises both, and a wrong pattern had also marked one correct retrieval as a miss.

After the fixes, on December 17, 2026:

- **Correct answers:** 19 of 20 in the saved run. The miss was the pizza question again: the twin did say it had no answer, but the matcher tripped on the curly apostrophe.
- **Retrieval found the right document:** 10 of 10
- **Median response time:** 1.3 s
- **Average prompt size:** 1,144 tokens, a quarter of the original 4,397
- **Average answer size:** 56 tokens

The chat at the top of this page is the same one the eval tests.
