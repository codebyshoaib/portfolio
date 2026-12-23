---
title: "AI exam generator"
slug: "exam-generator"
summary: "A teacher picks the chapters; the platform writes the paper and hands back a DOCX or PDF. Built end to end at Taleemabad."
metrics: "5,000+ teachers"
category: "ai-ml"
order: 1
---

## The problem

Teachers on Taleemabad's platform write their own exam papers. More than 5,000 teachers use the generator, across two regions that each have their own curriculum, and a paper is only useful if it comes out as a file a school can print.

## What I built

I built it end to end, from the API to the export:

- **Backend.** Django REST endpoints that queue the work as Celery tasks. Each task calls the AI generation service and retries on failure, so a slow or flaky model call delays a paper instead of losing it.
- **Front end.** The React screens teachers use to choose what goes into a paper.
- **Curricula.** Support for two regions' curricula, so the same generator serves both.
- **Export.** Question images are served through an S3 proxy into DOCX and PDF export, so pictures survive into the printed paper.
- **Deployment.** Docker and Kubernetes.

## Why it is built this way

An AI call is the slowest and least reliable step in the request. Putting it behind a task queue with retries keeps the API fast and makes a failure something the system recovers from, not something the teacher sees.

The S3 proxy exists because export runs on the server: the document builder has to fetch every image itself, with access the browser doesn't share.

## Stack

Python, Django REST Framework, Celery, React, TypeScript, AWS S3, Docker, Kubernetes.
