---
title: "Crash hunt: 1,900 out-of-memory crashes in a week"
slug: "crash-hunt"
summary: "Low-end Android phones kept dying on a 266 MB allocation. The cause was 40 lines of Java nobody had read. I sent Capacitor a fix."
metrics: "1,900 crashes in 7 days"
category: "mobile-app"
githubUrl: "https://github.com/ionic-team/capacitor/pull/8533"
order: 2
---

## The symptom

Crashlytics showed 1,900 `OutOfMemoryError` crashes in 7 days, all with one signature. One user hit it 13 times in a row. Every crash tried to allocate the same 266 MB block, and only on TECNO, Vivo and Infinix phones: the low-RAM Android devices a large share of our users carry.

## Two days of wrong answers

I blamed image caching, then a memory leak in a Dexie subscriber, then oversized IndexedDB records. All three were wrong. Nothing in our JavaScript touched 266 MB.

## What cracked it

I stopped guessing and read the Capacitor source. Its Android bridge runs Java's `String.format` on every `console.log` message **before** any log-level or production guard. So `console.log(response)` on a large record, with base64 audio inside it, made Java build the whole thing as one string. On these phones the WebView heap tops out around 192 MB, so the allocation failed and the app died.

## The fix, in four layers

1. **Build:** Terser strips `console.*` in production builds.
2. **Runtime:** a guard wraps `console.*` and clamps any single argument to 8 KB before it can cross the bridge. This survives a build-config regression and works in dev builds too.
3. **Review:** an agent rule rejects new code that logs raw response, record or error objects.
4. **Observability:** a Terser setting had also been stripping our Crashlytics breadcrumbs in production. Fixed.

Any one layer can regress silently. All four together stay up.

## Upstream

I opened the fix in Capacitor itself: [ionic-team/capacitor#8533](https://github.com/ionic-team/capacitor/pull/8533), which caps the message length before `String.format` runs. It is open at the time of writing.

## What I took from it

Read the SDK source early. A third-party library feels like a black box until you open it, and the bug costing thousands of crashes can sit in code nobody on the team has looked at. The full decision record, with the options I rejected, is in the [decision log](/decisions/capacitor-console-log-oom-clamp).
