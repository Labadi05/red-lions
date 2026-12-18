import Link from "next/link";
import db from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { getBirthdays } from "@/lib/birthdays";
import { formatDayMonth } from "@/lib/format";
import CopyButton from "../news/CopyButton";
import InfoRow from "./InfoRow";
import { toggleBirthdayAlerts } from "./actions";

export const dynamic = "force-dynamic";

export default async function AdminInfoPage() {
  await requireAdmin("info");

  const players = db
    .prepare(
      "SELECT id, number, name, birthday, phone FROM players ORDER BY CAST(number AS INTEGER)"
    )
    .all();

  const birthdays = getBirthdays();
  const daysById = Object.fromEntries(birthdays.map((b) => [b.id, b.days]));
  const upcoming = birthdays.slice(0, 5);

  const alertsOn =
    db.prepare("SELECT value FROM site_settings WHERE key = 'bday_alerts'").get()?.value === "1";

  const phones = players
    .filter((p) => p.phone)
    .map((p) => `${p.number} ${p.name}: ${p.phone}`)
    .join("\n");

  return (
    <main className="min-h-screen bg-neutral-950 px-6 py-12 text-white">
      <div className="mx-auto max-w-4xl">
        <Link href="/admin" className="text-sm text-red-400 hover:underline">
          ← Dashboard
        </Link>
        <h1 className="mt-4 text-4xl font-bold">Player info 📇</h1>
        <p className="mt-2 text-neutral-400">
          Birthdays (day and month only) and phone numbers. Players fill these in themselves
          from their portal, and you can edit anyone here. Teammates see birthdays but never
          phone numbers.
        </p>

        <div className="mt-8 grid gap-4 md:grid-cols-2">
          <div className="rounded-xl border border-neutral-800 bg-neutral-900 p-5">
            <h2 className="font-semibold text-red-500">Next birthdays</h2>
            {upcoming.length === 0 ? (
              <p className="mt-3 text-sm text-neutral-500">No birthdays saved yet.</p>
            ) : (
              <ul className="mt-3 space-y-2 text-sm">
                {upcoming.map((b) => (
                  <li key={b.id} className="flex items-center gap-3">
                    <span className="w-8 font-black text-red-600">{b.number}</span>
                    <span className="flex-1">{b.name}</span>
                    <span className="text-neutral-400">{formatDayMonth(b.birthday)}</span>
                    <span className="w-20 text-right text-xs text-gold">
                      {b.days === 0 ? "Today 🎂" : b.days === 1 ? "Tomorrow" : `in ${b.days} days`}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="rounded-xl border border-neutral-800 bg-neutral-900 p-5">
            <h2 className="font-semibold text-red-500">Phone alert on the day</h2>
            <p className="mt-2 text-sm text-neutral-400">
              Send everyone a &quot;🎂 Birthday today&quot; notification at 08:00 (Jinzhou time).
              The birthday banner in the portal always shows, with or without this.
            </p>
            <form action={toggleBirthdayAlerts} className="mt-4 flex items-center gap-3">
              <input type="hidden" name="on" value={alertsOn ? "0" : "1"} />
              <span
                className={`rounded-full px-3 py-1 text-xs font-semibold ${
                  alertsOn ? "bg-green-900 text-green-300" : "bg-neutral-700 text-neutral-300"
                }`}
              >
                {alertsOn ? "On" : "Off"}
              </span>
              <button className="rounded-lg border border-neutral-700 px-3 py-1.5 text-sm hover:border-red-600">
                {alertsOn ? "Turn off" : "Turn on"}
              </button>
            </form>
          </div>
        </div>

        <div className="mt-10 flex flex-wrap items-center gap-3">
          <h2 className="text-xl font-semibold text-red-500">All players</h2>
          {phones && <CopyButton text={phones} />}
        </div>
        <div className="mt-4 space-y-3">
          {players.map((p) => (
            <InfoRow key={p.id} player={p} days={daysById[p.id] ?? null} />
          ))}
        </div>
      </div>
    </main>
  );
}