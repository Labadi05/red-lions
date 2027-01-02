// Red Lions smoke test: checks a RUNNING server over HTTP.
//
//   node scripts/smoke-test.mjs                       -> http://localhost:3000
//   BASE=https://your-site node scripts/smoke-test.mjs
//
// Optional logins (the account must exist, nothing is changed in the data):
//   SMOKE_ADMIN_USER / SMOKE_ADMIN_PASS   captain or admin account
//   SMOKE_PLAYER_USER / SMOKE_PLAYER_PASS a normal player account
//
// The lock-out test uses a made-up username, so no real account gets locked.
// It adds a few lines to the captain's "failed logins" list.

const BASE = process.env.BASE || "http://localhost:3000";
const results = [];

function record(id, group, name, expected, actual, pass) {
  results.push({ id, group, name, expected, actual, pass });
  console.log(`${pass ? "PASS" : "FAIL"}  ${id}  ${name}  (expected ${expected}, got ${actual})`);
}

async function get(path, cookie) {
  return fetch(BASE + path, {
    redirect: "manual",
    headers: cookie ? { cookie } : {},
  });
}

// Reads the hidden fields Next.js puts into the login form, then submits it
async function login(username, password) {
  const html = await (await fetch(BASE + "/login")).text();
  // The texts also sit inside the page data, so count them before and after
  const baseWrong = html.split("Wrong username or password").length - 1;
  const forms = [...html.matchAll(/<form[\s\S]*?<\/form>/g)].map((m) => m[0]);
  const form = forms.find((f) => f.includes('name="password"'));
  const fd = new FormData();
  for (const tag of form.match(/<input[^>]*>/g)) {
    const name = /name="([^"]*)"/.exec(tag)?.[1];
    const value = /value="([^"]*)"/.exec(tag)?.[1] ?? "";
    if (name && name !== "username" && name !== "password") {
      fd.append(name, value.replaceAll("&quot;", '"'));
    }
  }
  fd.set("username", username);
  fd.set("password", password);

  const res = await fetch(BASE + "/login", { method: "POST", body: fd, redirect: "manual" });
  const body = await res.text();
  const cookie = (res.headers.get("set-cookie") || "").split(";")[0];
  return {
    status: res.status,
    location: res.headers.get("location"),
    cookie: cookie.startsWith("rl_session=") ? cookie : "",
    locked: /Too many attempts\. Try again in \d+ minutes/.test(body),
    wrong: body.split("Wrong username or password").length - 1 > baseWrong,
  };
}

const redirectsToLogin = (res) =>
  [303, 307, 308].includes(res.status) && (res.headers.get("location") || "").includes("/login");

// ---------- 1. Public pages ----------
const PUBLIC = ["/", "/about", "/squad", "/fixtures", "/news", "/stats", "/gallery", "/contact", "/login", "/install", "/manifest.webmanifest"];
let n = 1;
for (const path of PUBLIC) {
  const res = await get(path);
  record(`S${String(n++).padStart(2, "0")}`, "Public pages", `GET ${path}`, 200, res.status, res.status === 200);
}

// ---------- 2. Private pages need a login ----------
for (const path of ["/portal", "/portal/inbox", "/admin", "/admin/money", "/admin/squad", "/admin/ratings"]) {
  const res = await get(path);
  record(`S${String(n++).padStart(2, "0")}`, "Access control", `GET ${path} without login`, "redirect to /login", `${res.status} ${res.headers.get("location") ?? ""}`.trim(), redirectsToLogin(res));
}

// ---------- 3. File routes ----------
for (const [path, label] of [
  ["/media/..%2F..%2Fpackage.json", "path traversal in /media"],
  ["/media/not-a-real-file.webp", "unknown image name"],
  ["/clip/not-a-real-clip.mp4", "unknown clip name"],
  ["/player-photo/p-0000.webp", "unknown player photo"],
]) {
  const res = await get(path);
  record(`S${String(n++).padStart(2, "0")}`, "File routes", `GET ${label}`, 404, res.status, res.status === 404);
}

{
  const res = await fetch(BASE + "/api/upload-clip?caption=x&visibility=public", { method: "POST", body: "x" });
  record(`S${String(n++).padStart(2, "0")}`, "File routes", "POST /api/upload-clip without login", "401 or 403", res.status, [401, 403].includes(res.status));
}

// ---------- 4. Login, session and lock-out ----------
{
  const bad = await login("nobody-" + Date.now(), "wrong-password-123");
  record(`S${String(n++).padStart(2, "0")}`, "Login", "Unknown user is rejected with a generic message", "no cookie + generic error", `cookie=${bad.cookie ? "yes" : "no"}, generic=${bad.wrong}`, !bad.cookie && bad.wrong);
}

{
  const name = "locktest" + Date.now();
  let lastLocked = false;
  let lockedAt = 0;
  for (let i = 1; i <= 12; i++) {
    const r = await login(name, "wrong-password-" + i);
    if (r.locked && !lastLocked) lockedAt = i;
    lastLocked = lastLocked || r.locked;
  }
  record(`S${String(n++).padStart(2, "0")}`, "Login", "Account is locked after repeated failures", "locked on attempt 10 or 11", lockedAt ? `locked on attempt ${lockedAt}` : "never locked", lockedAt >= 10 && lockedAt <= 11);
}

const adminUser = process.env.SMOKE_ADMIN_USER;
const adminPass = process.env.SMOKE_ADMIN_PASS;
if (adminUser && adminPass) {
  const ok = await login(adminUser, adminPass);
  record(`S${String(n++).padStart(2, "0")}`, "Login", "Correct admin login", "303 to /portal + session cookie", `${ok.status} ${ok.location ?? ""} cookie=${ok.cookie ? "yes" : "no"}`, ok.status === 303 && ok.location === "/portal" && !!ok.cookie);

  const portal = await get("/portal", ok.cookie);
  record(`S${String(n++).padStart(2, "0")}`, "Login", "Admin opens /portal with the session", 200, portal.status, portal.status === 200);

  const dash = await get("/admin", ok.cookie);
  record(`S${String(n++).padStart(2, "0")}`, "Access control", "Admin opens /admin", 200, dash.status, dash.status === 200);

  const forged = ok.cookie.slice(0, -2) + (ok.cookie.endsWith("A") ? "B" : "A") + "x";
  const tampered = await get("/portal", forged);
  record(`S${String(n++).padStart(2, "0")}`, "Login", "A tampered session cookie is refused", "redirect to /login", `${tampered.status} ${tampered.headers.get("location") ?? ""}`.trim(), redirectsToLogin(tampered));
} else {
  console.log("(skipping admin login tests: set SMOKE_ADMIN_USER and SMOKE_ADMIN_PASS)");
}

const playerUser = process.env.SMOKE_PLAYER_USER;
const playerPass = process.env.SMOKE_PLAYER_PASS;
if (playerUser && playerPass) {
  const ok = await login(playerUser, playerPass);
  record(`S${String(n++).padStart(2, "0")}`, "Login", "Correct player login", "303 to /portal + session cookie", `${ok.status} ${ok.location ?? ""} cookie=${ok.cookie ? "yes" : "no"}`, ok.status === 303 && ok.location === "/portal" && !!ok.cookie);

  const portal = await get("/portal", ok.cookie);
  record(`S${String(n++).padStart(2, "0")}`, "Access control", "Player opens /portal", 200, portal.status, portal.status === 200);

  const dash = await get("/admin", ok.cookie);
  record(`S${String(n++).padStart(2, "0")}`, "Access control", "Player is kept out of /admin", "redirect to /portal", `${dash.status} ${dash.headers.get("location") ?? ""}`.trim(), [303, 307, 308].includes(dash.status) && (dash.headers.get("location") || "").includes("/portal"));

  const clip = await fetch(BASE + "/api/upload-clip?caption=x&visibility=public", { method: "POST", body: "x", headers: { cookie: ok.cookie } });
  record(`S${String(n++).padStart(2, "0")}`, "Access control", "Player cannot upload a clip", 403, clip.status, clip.status === 403);
} else {
  console.log("(skipping player tests: set SMOKE_PLAYER_USER and SMOKE_PLAYER_PASS)");
}

const failed = results.filter((r) => !r.pass).length;
console.log(`\n${results.length - failed}/${results.length} checks passed`);
if (process.env.JSON_OUT) {
  const fs = await import("fs");
  fs.writeFileSync(process.env.JSON_OUT, JSON.stringify(results, null, 2));
}
process.exit(failed ? 1 : 0);
