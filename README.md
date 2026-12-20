# CyberTrace – From Code to Production

CyberTrace is a browser cyber-security puzzle game (React 19 + Vite + TypeScript, 5 levels).
For the ESOF401 final assignment we added a small **CyberTrace API** (Node.js/Express) and made the
whole system packaged, automatically built and observable:

| Phase | Tool | Where |
|---|---|---|
| Packaging | **Docker** (multi-stage Dockerfile + Docker Compose) | `Dockerfile`, `docker-compose.yml` |
| Deployment (CI/CD) | **GitHub Actions** → GitHub Container Registry | `.github/workflows/ci.yml` |
| Monitoring | **Prometheus + Grafana** (dashboard + alert rules) | `monitoring/prometheus/`, `monitoring/grafana/` |
| Logging (bonus) | **Grafana Loki** with **Grafana Alloy** as collector | `monitoring/loki/`, `monitoring/alloy/` |

Team: Sedanur Yardımcı & Somia Atef – ESOF401 Software Deployment and Maintenance (Volkan Abur), 2026-27.

## Architecture

![Architecture](docs/architecture.png)

```
 developer ──git push──▶ GitHub ──▶ GitHub Actions: build → test → package ──push──▶ ghcr.io/simkodd/cybertrace
                                                                                          │ docker pull / build
 ┌──────────────────────────── docker compose ─────────────────────────────────────────────▼───────┐
 │  player ──HTTP──▶ app :8080  (React game + Express API: /health /api/levels /metrics)            │
 │                      │ stdout JSON logs                │ /metrics                                │
 │                      ▼                                 ▼                                         │
 │                 Alloy :12345 ──push──▶ Loki :3100   Prometheus :9090 (scrape 5 s, alert rules)   │
 │                                            ╲          ╱                                          │
 │                                             Grafana :3000 (dashboard: metrics + logs)            │
 └──────────────────────────────────────────────────────────────────────────────────────────────────┘
```

## Run everything (one command)

Requirements: Docker Desktop (or Docker Engine + Compose v2), 8 GB RAM, Node.js 22 only for the traffic script.

```bash
git clone https://github.com/simkodd/CyberTrace.git
cd CyberTrace
cp .env.example .env          # put your names / student IDs and a Grafana password here
docker compose up -d --build
docker compose ps             # app should be "healthy"
```

| URL | What |
|---|---|
| http://localhost:8080 | The game (served by the API container) |
| http://localhost:8080/health | Health check (JSON) |
| http://localhost:8080/metrics | Prometheus metrics |
| http://localhost:9090/targets | Prometheus – scrape target should be **UP** |
| http://localhost:9090/alerts | Prometheus alert rules |
| http://localhost:3000 | Grafana (login from `.env`, default admin/admin) → Dashboards → CyberTrace |

Generate traffic (normal requests, wrong/right keywords, 404, 400 and 500 errors):

```bash
node scripts/traffic.mjs http://localhost:8080 120          # 2 minutes of mixed traffic
node scripts/traffic.mjs http://localhost:8080 90 chaos     # many 500s → CyberTraceHighErrorRate alert fires
```

Logs in Grafana: **Explore → Loki** →
`{job="cybertrace", level="error"}` (filter by level) or `{job="cybertrace"} |= "wrong keyword"` (search).
The dashboard also has a log panel with a *Log level* drop-down and a *Search text* box.

Stop: `docker compose down` (add `-v` to delete stored metrics/logs).

## API

| Method | Path | Description |
|---|---|---|
| GET | `/health` | `{"status":"ok", version, team, levels, uptimeSeconds}` |
| GET | `/api/levels` | list of levels (no answers) |
| GET | `/api/levels/:id` | mission and files of one level (keyword and hints removed) |
| POST | `/api/levels/:id/submit` | `{"keyword":"..."}` → `{"correct":true/false}` – checked on the server |
| GET | `/metrics` | Prometheus metrics |
| GET | `/api/chaos` | fails on purpose with 500 (to demo error logs and alerts) |

The game still checks keywords in the browser, and it also sends every attempt to
`/api/levels/:id/submit`, so real play appears in the metrics and logs.

## Develop without Docker

```bash
npm install && npm run dev                       # game on http://localhost:5173 (proxies /api to :8080)
cd server && npm install && npm start            # API on http://localhost:8080
cd server && npm test                            # vitest + supertest API tests
```

## CI/CD

`.github/workflows/ci.yml` runs on every push and pull request:

1. **Build** – `npm ci` + `npm run build` for the game, installs API dependencies, validates `docker-compose.yml`.
2. **Test** – `npm test` in `server/` (vitest).
3. **Package** – builds the Docker image with Buildx, smoke-tests `/health`, and on `main` or a `v*` tag
   pushes it to `ghcr.io/<owner>/cybertrace` (tags: `latest`, branch, short SHA, version) using the built-in `GITHUB_TOKEN`.

No passwords or tokens are stored in the repository: Grafana credentials come from `.env` (git-ignored),
and the registry login uses the `GITHUB_TOKEN` secret that GitHub provides.

## Repository layout

```
server/                 CyberTrace API (Express, pino logs, prom-client metrics, vitest tests)
src/                    React game (levels in src/game/levels/*.json, shared with the API)
Dockerfile              multi-stage image: build game → install API deps → small runtime
docker-compose.yml      app + Prometheus + Grafana + Loki + Alloy
monitoring/             all tool configuration files
scripts/traffic.mjs     traffic generator
docs/frontend.md        notes on the landing page / WebGL assets
```
