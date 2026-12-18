import Link from "next/link";
import db from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { getRanking, rateColor } from "@/lib/attendance";
import AccountForm from "./AccountForm";
import { setAdminRole } from "./actions";
import { AREAS, hasPermission } from "@/lib/permissions";
import AdminAccessForm from "./AdminAccessForm";

export const dynamic = "force-dynamic";

const FILTERS = [
  ["all", "All events"],
  ["training", "🏃 Trainings"],
  ["match", "⚽ Matches"],
  ["meeting", "🗣️ Meetings"],
];

export default async function AdminPage({ searchParams }) {
    const admin = await requireAdmin();
  const { type } = await searchParams;
  const active = FILTERS.some(([key]) => key === type) ? type : "all";

  const ranking = getRanking(active);
  const newFeedback = db
    .prepare("SELECT COUNT(*) AS n FROM feedback WHERE status = 'new'")
    .get().n;
  const failures = db
    .prepare(
      `SELECT at, username, ip, reason FROM login_failures
       WHERE at > datetime('now', '-7 days') ORDER BY id DESC LIMIT 15`,
    )
    .all();
  const REASONS = {
    bad_password: "Wrong password",
    unknown_user: "Unknown username",
    lockout: "🔒 Locked for 15 min",
  };

  const players = db
    .prepare(
            `SELECT p.id, p.number, p.name, p.position, u.username,
              u.id AS user_id, u.role, u.is_owner
       FROM players p LEFT JOIN users u ON u.player_id = p.id
       ORDER BY CAST(p.number AS INTEGER)`
    )
    .all();

      const admins = admin.is_owner
    ? db
        .prepare(
          `SELECT u.id, u.username, u.perms, p.name, p.number
           FROM users u LEFT JOIN players p ON p.id = u.player_id
           WHERE u.role = 'admin' AND u.is_owner = 0
           ORDER BY u.id`
        )
        .all()
    : [];
  const visibleAreas = AREAS.filter((a) => a.href && hasPermission(admin, a.key));

  const linkStyle =
    "rounded-full bg-red-600 px-5 py-2 text-sm font-semibold hover:bg-red-500";

  return (
    <main className="min-h-screen bg-neutral-950 px-6 py-12 text-white">
      <div className="mx-auto max-w-4xl">
        <Link href="/portal" className="text-sm text-red-400 hover:underline">
          ← Portal
        </Link>
        <h1 className="mt-4 text-4xl font-bold">Captain&apos;s Dashboard 🦁</h1>

        <div className="mt-6 flex flex-wrap gap-3">
                    {visibleAreas.map((a) => (
            <Link key={a.key} href={a.href} className={linkStyle}>
              {a.icon} {a.label}
              {a.key === "feedback" && newFeedback > 0 ? ` (${newFeedback} new)` : ""}
            </Link>
          ))}
                    {admin.is_owner && (
            <Link href="/admin/backup" className={linkStyle}>
              💾 Backups
            </Link>
          )}
        </div>

                {visibleAreas.length === 0 && (
          <p className="mt-4 text-sm text-neutral-400">
            You don&apos;t have access to any areas yet. Ask the captain.
          </p>
        )}

        <h2 className="mt-12 text-xl font-semibold text-red-500">
          Attendance ranking 📈
        </h2>
        {admin.is_owner && (
  <details className="mt-10 rounded-xl border border-neutral-800 bg-neutral-900 p-4">
    <summary className="cursor-pointer text-sm font-semibold">
      🔐 Failed logins, last 7 days ({failures.length}
      {failures.length === 15 ? "+" : ""})
    </summary>
    {failures.length === 0 ? (
      <p className="mt-3 text-sm text-neutral-500">None. All quiet.</p>
    ) : (
      <div className="mt-3 overflow-x-auto">
        <table className="w-full min-w-[420px] text-left text-xs">
          <thead className="text-neutral-500">
            <tr>
              <th className="py-1 pr-3">When (UTC)</th>
              <th className="py-1 pr-3">Username</th>
              <th className="py-1 pr-3">Address</th>
              <th className="py-1">What happened</th>
            </tr>
          </thead>
          <tbody>
            {failures.map((f, i) => (
              <tr key={i} className="border-t border-neutral-800">
                <td className="py-1 pr-3 text-neutral-400">{f.at}</td>
                <td className="py-1 pr-3">{f.username || "(empty)"}</td>
                <td className="py-1 pr-3 text-neutral-400">{f.ip}</td>
                <td className="py-1">{REASONS[f.reason] ?? f.reason}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    )}
  </details>
)}
        <p className="mt-1 text-sm text-neutral-400">
          Only events you have checked in count. No-show = said
          &quot;Coming&quot; but did not come.
        </p>

        <div className="mt-4 flex flex-wrap gap-2">
          {FILTERS.map(([key, label]) => (
            <Link
              key={key}
              href={key === "all" ? "/admin" : `/admin?type=${key}`}
              className={`rounded-full border px-4 py-1.5 text-sm ${
                active === key
                  ? "border-red-600 bg-red-600 font-semibold"
                  : "border-neutral-700 hover:border-red-600"
              }`}
            >
              {label}
            </Link>
          ))}
        </div>

        {ranking.length === 0 ? (
          <p className="mt-6 text-neutral-500">
            No data yet. Open <span className="text-neutral-300">Events</span>{" "}
            and use ✔️ Check-in on a past event.
          </p>
        ) : (
          <div className="mt-6 overflow-x-auto rounded-xl border border-neutral-800">
            <table className="w-full min-w-[560px] text-sm">
              <thead className="bg-neutral-900 text-xs uppercase text-neutral-400">
                <tr>
                  <th className="px-3 py-3 text-left">#</th>
                  <th className="px-3 py-3 text-left">Player</th>
                  <th className="px-3 py-3 text-center">Events</th>
                  <th className="px-3 py-3 text-center">Came</th>
                  <th className="px-3 py-3 text-center">Rate</th>
                  <th className="px-3 py-3 text-center">Replied</th>
                  <th className="px-3 py-3 text-center">No-shows</th>
                  <th className="px-3 py-3 text-center">Declined</th>
                </tr>
              </thead>
              <tbody>
                {ranking.map((r, i) => (
                  <tr key={r.id} className="border-t border-neutral-800">
                    <td className="px-3 py-3 text-neutral-500">{i + 1}</td>
                    <td className="px-3 py-3">
                      <span className="font-black text-red-600">
                        {r.number}
                      </span>{" "}
                      {r.name}
                    </td>
                    <td className="px-3 py-3 text-center">{r.events}</td>
                    <td className="px-3 py-3 text-center">{r.attended}</td>
                    <td
                      className={`px-3 py-3 text-center font-bold ${rateColor(r.rate)}`}
                    >
                      {r.rate}%
                    </td>
                    <td className="px-3 py-3 text-center">{r.responseRate}%</td>
                    <td
                      className={`px-3 py-3 text-center ${
                        r.no_shows > 0
                          ? "font-semibold text-red-400"
                          : "text-neutral-500"
                      }`}
                    >
                      {r.no_shows}
                    </td>
                    <td className="px-3 py-3 text-center text-neutral-400">
                      {r.declined}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

   
      {/* Vice Captain Access — Owner only */}
      {admin.is_owner && admins.length > 0 && (
        <>
          <h2 className="mt-14 text-xl font-semibold text-red-500">
            Vice captain access 🛡️
          </h2>

          <p className="mt-1 text-sm text-neutral-400">
            Choose which areas each admin can use. Changes apply immediately.
            Backups and giving admin access always stay with you.
          </p>

          <div className="mt-4 space-y-3">
            {admins.map((a) => (
              <AdminAccessForm
                key={a.id}
                userId={a.id}
                title={`${a.name ?? a.username}${a.number ? ` (#${a.number})` : ""}`}
                perms={a.perms}
              />
            ))}
          </div>
        </>
      )}

      {/* Player Accounts — Accounts permission required */}
      {hasPermission(admin, "accounts") && (
        <>
          <h2 className="mt-14 text-xl font-semibold text-red-500">
            Player accounts
          </h2>

          <p className="mt-1 text-sm text-neutral-400">
            Create or reset player logins. Send each player their username and
            password privately (for example on WeChat).
          </p>

          <div className="mt-4 space-y-3">
            {players.map((p) => (
              <div
                key={p.id}
                className="rounded-xl border border-neutral-800 bg-neutral-900 p-4"
              >
                <div className="flex items-center gap-3">
                  <span className="text-2xl font-black text-red-600">
                    {p.number}
                  </span>

                  <span className="font-medium">{p.name}</span>

                  <span className="text-sm text-neutral-500">
                    {p.position}
                  </span>

                  {p.is_owner ? (
                    <span className="rounded-full bg-yellow-900 px-2 py-0.5 text-xs text-yellow-300">
                      👑 Captain
                    </span>
                  ) : p.role === "admin" ? (
                    <span className="rounded-full bg-blue-900 px-2 py-0.5 text-xs text-blue-300">
                      🛡️ Admin
                    </span>
                  ) : null}

                  <span
                    className={`ml-auto rounded-full px-2 py-0.5 text-xs ${
                      p.username
                        ? "bg-green-900 text-green-300"
                        : "bg-neutral-800 text-neutral-400"
                    }`}
                  >
                    {p.username ? `Account: ${p.username}` : "No account"}
                  </span>
                </div>

                <AccountForm
                  playerId={p.id}
                  hasAccount={Boolean(p.username)}
                  defaultUsername={
                    p.username ??
                    `${p.name.toLowerCase().replace(/[^a-z0-9]/g, "")}${p.number}`
                  }
                />

                {/* Only Owner can change admin roles */}
                {admin.is_owner && p.user_id && !p.is_owner && (
                  <form action={setAdminRole} className="mt-3">
                    <input
                      type="hidden"
                      name="userId"
                      value={p.user_id}
                    />

                    <input
                      type="hidden"
                      name="makeAdmin"
                      value={p.role === "admin" ? "0" : "1"}
                    />

                    <button className="rounded-lg border border-blue-900 px-3 py-1 text-xs text-blue-300 hover:bg-blue-950">
                      {p.role === "admin"
                        ? "Remove admin access"
                        : "Make vice captain (admin)"}
                    </button>
                  </form>
                )}
              </div>
            ))}
          </div>
        </>
      )}
      </div>
    </main>
  );
}
