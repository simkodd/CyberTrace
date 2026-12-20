// CyberTrace API. Endpoints:
//   GET  /health                    – status of the application
//   GET  /api/levels                – list of levels (no answers)
//   GET  /api/levels/:id            – one level's mission and files (no answer)
//   POST /api/levels/:id/submit     – server-side keyword check  { "keyword": "..." }
//   GET  /metrics                   – Prometheus metrics
//   GET  /api/chaos                 – throws on purpose (demo of error logs/alerts)
// It also serves the built React game (dist/) when PUBLIC_DIR exists.
import express from "express";
import { existsSync } from "node:fs";
import { join } from "node:path";
import pinoHttp from "pino-http";
import { logger, TEAM, STUDENT_IDS } from "./logger.js";
import { register, metricsMiddleware, keywordSubmissions } from "./metrics.js";
import { loadLevels, normalizeKeyword, publicLevel, summary } from "./levels.js";

export function createApp({ levels = loadLevels(), publicDir = process.env.PUBLIC_DIR, log = logger } = {}) {
  const app = express();
  const startedAt = Date.now();
  const version = process.env.APP_VERSION || "dev";

  app.disable("x-powered-by");
  app.use(express.json({ limit: "10kb" }));
  app.use(metricsMiddleware);
  app.use(
    pinoHttp({
      logger: log,
      // health checks and scrapes every few seconds would drown the real logs
      autoLogging: { ignore: (req) => req.url === "/health" || req.url === "/metrics" },
      customLogLevel: (_req, res, err) => (err || res.statusCode >= 500 ? "error" : res.statusCode >= 400 ? "warn" : "info"),
      customSuccessMessage: (req, res) => `${req.method} ${req.url} -> ${res.statusCode}`,
      customErrorMessage: (req, res) => `${req.method} ${req.url} -> ${res.statusCode}`,
      serializers: { req: (req) => ({ method: req.method, url: req.url }), res: (res) => ({ statusCode: res.statusCode }) },
    }),
  );

  app.get("/health", (_req, res) => {
    res.json({
      status: "ok",
      service: "cybertrace-api",
      version,
      team: TEAM,
      studentIds: STUDENT_IDS,
      levels: levels.size,
      uptimeSeconds: Math.round((Date.now() - startedAt) / 1000),
    });
  });

  app.get("/metrics", async (_req, res) => {
    res.set("Content-Type", register.contentType);
    res.send(await register.metrics());
  });

  app.get("/api/levels", (_req, res) => {
    res.json([...levels.values()].sort((a, b) => a.id - b.id).map(summary));
  });

  app.get("/api/levels/:id", (req, res) => {
    const level = levels.get(Number(req.params.id));
    if (!level) {
      req.log.warn({ levelId: req.params.id }, "level not found");
      return res.status(404).json({ error: "level not found" });
    }
    res.json(publicLevel(level));
  });

  app.post("/api/levels/:id/submit", (req, res) => {
    const level = levels.get(Number(req.params.id));
    if (!level) {
      req.log.warn({ levelId: req.params.id }, "submit for unknown level");
      return res.status(404).json({ error: "level not found" });
    }
    const keyword = req.body?.keyword;
    if (typeof keyword !== "string" || !normalizeKeyword(keyword)) {
      req.log.warn({ levelId: level.id }, "empty or invalid keyword");
      return res.status(400).json({ error: "keyword (string) is required" });
    }
    const correct = normalizeKeyword(keyword) === normalizeKeyword(level.keyword);
    keywordSubmissions.inc({ level: String(level.id), result: correct ? "correct" : "wrong" });
    if (correct) {
      req.log.info({ levelId: level.id, result: "correct" }, `level ${level.id} solved`);
    } else {
      req.log.warn({ levelId: level.id, result: "wrong" }, `wrong keyword for level ${level.id}`);
    }
    res.json({ levelId: level.id, correct, ...(correct && level.finalMessage ? { finalMessage: level.finalMessage } : {}) });
  });

  app.get("/api/chaos", () => {
    throw new Error("chaos endpoint called: simulated failure");
  });

  app.use("/api", (req, res) => {
    req.log.warn("unknown API route");
    res.status(404).json({ error: "not found" });
  });

  // The React game. Unknown non-API paths fall back to index.html (client routing).
  if (publicDir && existsSync(publicDir)) {
    app.use(express.static(publicDir, { index: "index.html", maxAge: "1h" }));
    app.get("/{*splat}", (_req, res) => res.sendFile(join(publicDir, "index.html")));
  }

  // Last stop for thrown errors: answer 500. Handing the error to pino-http
  // (res.err) makes the request log line carry the real error and stack,
  // so each failure is logged once, at "error" level.
  // eslint-disable-next-line no-unused-vars
  app.use((err, req, res, _next) => {
    res.err = err;
    res.status(500).json({ error: "internal server error" });
  });

  return app;
}
