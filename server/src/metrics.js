// Prometheus metrics (prom-client). Prometheus scrapes GET /metrics every 5 s.
import client from "prom-client";

export const register = new client.Registry();
register.setDefaultLabels({ app: "cybertrace-api" });
client.collectDefaultMetrics({ register }); // CPU, memory, event loop lag…

export const httpRequests = new client.Counter({
  name: "http_requests_total",
  help: "HTTP requests by method, route and status code",
  labelNames: ["method", "route", "status"],
  registers: [register],
});

export const httpDuration = new client.Histogram({
  name: "http_request_duration_seconds",
  help: "HTTP response time in seconds",
  labelNames: ["method", "route", "status"],
  buckets: [0.005, 0.01, 0.025, 0.05, 0.1, 0.25, 0.5, 1, 2.5],
  registers: [register],
});

export const keywordSubmissions = new client.Counter({
  name: "cybertrace_keyword_submissions_total",
  help: "Keyword submissions by level and result (correct / wrong)",
  labelNames: ["level", "result"],
  registers: [register],
});

// Express middleware: times every request and counts it once the response ends.
// route = the matched Express path (/api/levels/:id), never the raw URL,
// so the number of label values stays small.
export function metricsMiddleware(req, res, next) {
  const end = httpDuration.startTimer();
  res.on("finish", () => {
    const route = req.route?.path
      ? (req.baseUrl || "") + req.route.path
      : req.path.startsWith("/api")
        ? "unmatched"
        : "static";
    const labels = { method: req.method, route, status: String(res.statusCode) };
    httpRequests.inc(labels);
    end(labels);
  });
  next();
}
