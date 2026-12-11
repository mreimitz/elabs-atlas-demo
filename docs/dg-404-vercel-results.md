# DG-404: Atlas on Vercel's Container Runtime, observations

Spike S4 of RS-35 (`planning/Research/RS-35-open-source-distribution/outputs/2026-11-21-spike-s4-vercel-test-plan.md` in the Atlas repository), run on this edition. Every row says what was observed and when. A row without an observation says "not measured".

## Limits read (Vercel docs, read 2026-12-11)

| Limit | Value | Source |
| --- | --- | --- |
| Container Runtime status | Beta, all plans | vercel.com/docs/functions/runtimes/container |
| How a container is built | Root `Dockerfile` (or `Dockerfile.vercel`) built by Vercel, pushed to Vercel Container Registry | same |
| Port | default 80, override with the `PORT` env var | same |
| Max request duration | Pro: default 300 s, max 800 s | vercel.com/docs/functions/limitations |
| Memory / CPU | Pro: default 2 GB / 1 vCPU, max 4 GB / 2 vCPU | same |
| Scale to zero | after 5 min without traffic (production), 30 s (preview); SIGTERM, 30 s grace | same |
| Streamed responses | count against the max duration | same |
| Cron | Vercel Cron sends GET only; Vercel Schedules (beta) can POST but has no auth header | vercel.com/docs/cron-jobs, /docs/schedules/configuration |
| Region | single region by default (`iad1`) | vercel.com/docs/functions/runtimes |

## Deployment

Not deployed yet.

## Q1. Cold start

Not measured.

## Q2. Event stream cut and reconnect

Not measured. `ATLAS_EVENT_STREAM_ENABLED=false` in phase 1.

## Q3. Daily jobs

Design: `ATLAS_SCHEDULER=external`; `.github/workflows/daily-jobs.yml` sends `POST /internal/jobs/run-due` at 00:23 UTC. Not observed yet.

## Q4. Fit

Not measured.
