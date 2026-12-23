# Node.js hosting comparison — Wave 2 research

Status: preliminary comparison only. No hosting provider selected and no deployment performed.

## LES CADAS constraints

- React/Vite frontend and Express API must be served from one HTTPS origin.
- Node.js 22 runtime, environment variables, persistent process, health/readiness endpoint, custom domain, and GitHub main integration are required.
- NeonDB remains the external PostgreSQL provider; do not pay for a second managed database unless a concrete need appears.
- H5P package storage may require a separate object-storage service; do not assume an ephemeral application filesystem is durable.
- Hosting must be evaluated against actual monthly traffic, idle behavior, memory, storage, backup, and outbound transfer.
- Docker is not a prerequisite.

## Initial option: Render

Render currently advertises a free Node.js web service with 750 instance-hours per workspace/month, TLS, and Git-based deploys. Free services spin down after 15 minutes idle and may restart; this is useful for preview/UAT but not a dependable always-on student experience. Paid web services start at USD 7/month for 0.5 CPU and 512 MB and do not spin down. Compute is separate from any separately billed storage, workers, or other services.

Source: https://render.com/hosting/nodejs

## Evaluation checklist before selection

| Criterion | Required evidence |
|---|---|
| Runtime | Node.js 22, npm workspace build/start commands |
| Always-on | Idle behavior and restart characteristics |
| Memory/CPU | Enough for Express + H5P package delivery; benchmark first |
| HTTPS/domain | Custom domain, automatic TLS, same-origin routing |
| Secrets | Environment variables, rotation, access controls |
| Storage | Durable object storage or external bucket; no reliance on ephemeral disk |
| Network | Stable outbound connection to Neon region; test latency |
| Logs/health | Access to logs, health checks, readiness checks |
| Cost | Monthly compute + storage + bandwidth + tax |
| Portability | No provider-specific runtime lock-in |

## Recommendation / gate

Keep hosting deferred until CRUD, H5P compatibility, security tests, and UAT are complete. Render is a reasonable first candidate to benchmark because the app uses a standard Node.js process, but do not select it solely on its entry price. Confirm current pricing and limits immediately before any decision. No deployment without explicit user approval.
