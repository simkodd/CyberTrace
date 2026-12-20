import { describe, it, expect } from "vitest";
import request from "supertest";
import pino from "pino";
import { createApp } from "../src/app.js";
import { loadLevels, normalizeKeyword } from "../src/levels.js";

const app = createApp({ log: pino({ level: "silent" }), publicDir: undefined });
const levels = loadLevels();

describe("CyberTrace API", () => {
  it("GET /health returns ok", async () => {
    const res = await request(app).get("/health");
    expect(res.status).toBe(200);
    expect(res.body.status).toBe("ok");
    expect(res.body.levels).toBe(levels.size);
  });

  it("GET /api/levels lists every level without answers", async () => {
    const res = await request(app).get("/api/levels");
    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(levels.size);
    expect(JSON.stringify(res.body)).not.toContain("keyword");
  });

  it("GET /api/levels/:id hides keyword and hints", async () => {
    const res = await request(app).get("/api/levels/1");
    expect(res.status).toBe(200);
    expect(res.body.title).toBe(levels.get(1).title);
    expect(res.body.keyword).toBeUndefined();
    expect(res.body.hints).toBeUndefined();
  });

  it("returns 404 for an unknown level", async () => {
    expect((await request(app).get("/api/levels/999")).status).toBe(404);
  });

  it("accepts the right keyword in any case and with spaces", async () => {
    const kw = levels.get(1).keyword.toLowerCase().split("").join(" ");
    const res = await request(app).post("/api/levels/1/submit").send({ keyword: kw });
    expect(res.status).toBe(200);
    expect(res.body.correct).toBe(true);
  });

  it("rejects a wrong keyword", async () => {
    const res = await request(app).post("/api/levels/1/submit").send({ keyword: "nope" });
    expect(res.body.correct).toBe(false);
  });

  it("returns 400 when the keyword is missing", async () => {
    expect((await request(app).post("/api/levels/1/submit").send({})).status).toBe(400);
  });

  it("returns 500 from the chaos endpoint", async () => {
    expect((await request(app).get("/api/chaos")).status).toBe(500);
  });

  it("GET /metrics exposes Prometheus metrics", async () => {
    await request(app).get("/api/levels");
    const res = await request(app).get("/metrics");
    expect(res.status).toBe(200);
    expect(res.text).toContain("http_requests_total");
    expect(res.text).toContain('route="/api/levels"');
    expect(res.text).toContain("cybertrace_keyword_submissions_total");
  });

  it("normalizes keywords like the frontend (Turkish i)", () => {
    expect(normalizeKeyword(" fire wall ")).toBe("FIREWALL");
  });
});
