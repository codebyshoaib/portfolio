---
title: "Varys: an orchestrator that runs coding agents overnight"
slug: "varys"
summary: "A queue, a planner that writes a plan for my approval, and Claude Code workers that run unattended behind a permission gate."
metrics: "189 tasks completed"
category: "ai-ml"
order: 4
---

## Why I built it

I use coding agents every day. Running them one chat at a time meant I was the scheduler: starting sessions, watching them, and deciding what each was allowed to touch. Varys takes that job.

It is built on an open-source orchestrator from Orenda-Project and runs on my own work every day.

## How it works

- **A queue.** I add tasks from the terminal, a web dashboard, or a Slack DM.
- **A plan before any work.** A planner session writes a short plan for each task. Nothing starts until I approve it.
- **Unattended workers.** Approved tasks run as Claude Code workers, mostly overnight, within each account's usage limits and the machine's memory.
- **A permission gate.** Production deploys, messages to people, payments, credentials, deletions and machine changes are parked for a human decision. Everything else proceeds.
- **A live dashboard.** It shows the queue, what needs me, each account's usage, and each task's timeline.

## The design choice that matters

The gate is the product. An agent that can run overnight is only useful if I can trust what it will not do. Letting it do ordinary work freely, and stopping it at exactly the actions that cannot be undone or that speak for me, lets it run unattended without me reading every step.

## Where it stands

As of 17 December 2026 the queue shows 189 completed tasks. The repository is private; I'm happy to walk through it on a call.

## Stack

Python, Claude Code, systemd and launchd services, a local web dashboard, Slack.
