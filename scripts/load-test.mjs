// Simple read-load test: N concurrent "users" each request public pages R times.
//   BASE=http://localhost:3000 USERS=25 ROUNDS=20 node scripts/load-test.mjs
const BASE = process.env.BASE || "http://localhost:3000";
const USERS = Number(process.env.USERS || 25);
const ROUNDS = Number(process.env.ROUNDS || 20);
const PATHS = ["/", "/squad", "/fixtures", "/news", "/stats"];

const times = [];
let errors = 0;
async function user() {
  for (let i = 0; i < ROUNDS; i++) {
    const path = PATHS[i % PATHS.length];
    const t0 = performance.now();
    try {
      const res = await fetch(BASE + path);
      await res.arrayBuffer();
      if (res.status !== 200) errors++;
    } catch {
      errors++;
    }
    times.push(performance.now() - t0);
  }
}
const start = performance.now();
await Promise.all(Array.from({ length: USERS }, user));
const total = (performance.now() - start) / 1000;
times.sort((a, b) => a - b);
const pct = (p) => times[Math.min(times.length - 1, Math.floor((p / 100) * times.length))];
console.log(JSON.stringify({
  users: USERS, requests: times.length, errors, seconds: +total.toFixed(2),
  requestsPerSecond: +(times.length / total).toFixed(1),
  medianMs: +pct(50).toFixed(0), p95Ms: +pct(95).toFixed(0), maxMs: +times[times.length - 1].toFixed(0),
}));
