#!/usr/bin/env node
// Generates demo traffic against CyberTrace: normal requests, wrong and right
// keywords, 404/400 errors and a few 500s from /api/chaos.
// Usage: node scripts/traffic.mjs [baseUrl] [seconds] [chaos]
//        node scripts/traffic.mjs http://localhost:8080 120
//        node scripts/traffic.mjs http://localhost:8080 90 chaos   <- ~30 % errors, fires the alert
const base = process.argv[2] || "http://localhost:8080";
const seconds = Number(process.argv[3] || 60);
const chaos = process.argv[4] === "chaos";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

const answers = { 1: "FIREWALL" }; // only level 1 is solved on purpose; others get guesses
const guesses = ["password", "admin", "letmein", "root", "hunter2", "qwerty"];

async function call(method, path, body) {
  try {
    const res = await fetch(base + path, {
      method,
      headers: body ? { "Content-Type": "application/json" } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    });
    return res.status;
  } catch {
    return "ERR";
  }
}

const actions = [
  [30, () => call("GET", "/api/levels")],
  [25, () => call("GET", `/api/levels/${1 + Math.floor(Math.random() * 5)}`)],
  [20, () => { const id = 1 + Math.floor(Math.random() * 5); return call("POST", `/api/levels/${id}/submit`, { keyword: pick(guesses) }); }],
  [8, () => call("POST", "/api/levels/1/submit", { keyword: answers[1] })],
  [6, () => call("GET", "/api/levels/42")],                       // 404
  [5, () => call("POST", "/api/levels/2/submit", {})],              // 400
  [chaos ? 40 : 3, () => call("GET", "/api/chaos")],                // 500
  [3, () => call("GET", "/health")],
];
const total = actions.reduce((s, [w]) => s + w, 0);
function randomAction() {
  let r = Math.random() * total;
  for (const [w, fn] of actions) if ((r -= w) < 0) return fn;
  return actions[0][1];
}

const counts = {};
const end = Date.now() + seconds * 1000;
console.log(`Sending traffic to ${base} for ${seconds}s …`);
while (Date.now() < end) {
  const batch = await Promise.all(Array.from({ length: 5 }, () => randomAction()()));
  for (const s of batch) counts[s] = (counts[s] || 0) + 1;
  await sleep(200 + Math.random() * 300);
}
console.log("Responses by status:", counts);
