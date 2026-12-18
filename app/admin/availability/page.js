import Link from "next/link";
import db from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { nowInJinzhou } from "@/lib/format";
import { AWAY_KINDS } from "@/lib/availabilityKinds";
import AvailabilityAdminForm from "./AvailabilityAdminForm";
import { deleteAvailabilityAdmin } from "./actions";

export const dynamic = "force-dynamic";

function Entry({ a }) {
  return (
    <div className="flex flex-wrap items-center gap-3 rounded-xl border border-neutral-800 bg-neutral-900 p-4">
      <span className="text-2xl">{AWAY_KINDS[a.kind].icon}</span>
      <div className="min-w-0 flex-1">
        <div className="font-semibold">
          <span className="text-red-500">{a.number}</span> {a.name}{" "}
          <span className="text-sm font-normal text-neutral-400">
            · {AWAY_KINDS[a.kind].label}
          </span>
        </div>
        <div className="text-xs text-neutral-400">
          {a.start_date} → {a.end_date ?? "until further notice"}
        </div>
        {a.note && <div className="mt-1 text-xs text-neutral-300">{a.note}</div>}
      </div>
      <form action={deleteAvailabilityAdmin}>
        <input type="hidden" name="id" value={a.id} />
        <button className="rounded-lg border border-red-900 px-3 py-1 text-xs text-red-400 hover:bg-red-950">
          Remove
        </button>
      </form>
    </div>
  );
}

export default async function AdminAvailabilityPage() {
  await requireAdmin("availability");
  const today = nowInJinzhou().slice(0, 10);

  const players = db
    .prepare("SELECT id, number, name FROM players ORDER BY CAST(number AS INTEGER)")
    .all();

  const rows = db
    .prepare(
      `SELECT av.*, p.number, p.name
       FROM availability av JOIN players p ON p.id = av.player_id
       WHERE av.end_date IS NULL OR av.end_date >= date(?, '-30 days')
       ORDER BY av.start_date`
    )
    .all(today);

  const now = rows.filter((a) => a.start_date <= today && (!a.end_date || a.end_date >= today));
  const upcoming = rows.filter((a) => a.start_date > today);
  const ended = rows.filter((a) => a.end_date && a.end_date < today);

  return (
    <main className="min-h-screen bg-neutral-950 px-6 py-12 text-white">
      <div className="mx-auto max-w-3xl">
        <Link href="/admin" className="text-sm text-red-400 hover:underline">
          ← Dashboard
        </Link>
        <h1 className="mt-4 text-4xl font-bold">Availability 📅</h1>
        <p className="mt-2 text-neutral-400">
          Injuries and trips. These players count as unavailable for events inside their dates
          (shown on Events, the lineup builder and Teams), and an excused absence does not hurt
          their attendance rate. Only you and the player see this.
        </p>

        <h2 className="mt-8 text-xl font-semibold text-red-500">Add for a player</h2>
        <div className="mt-4">
          <AvailabilityAdminForm players={players} today={today} />
        </div>

        <h2 className="mt-12 text-xl font-semibold text-red-500">Unavailable now ({now.length})</h2>
        <div className="mt-4 space-y-3">
          {now.length === 0 && <p className="text-neutral-500">Everyone is available.</p>}
          {now.map((a) => (
            <Entry key={a.id} a={a} />
          ))}
        </div>

        <h2 className="mt-12 text-xl font-semibold text-red-500">Coming up ({upcoming.length})</h2>
        <div className="mt-4 space-y-3">
          {upcoming.length === 0 && <p className="text-neutral-500">Nothing planned.</p>}
          {upcoming.map((a) => (
            <Entry key={a.id} a={a} />
          ))}
        </div>

        {ended.length > 0 && (
          <>
            <h2 className="mt-12 text-xl font-semibold text-neutral-400">
              Recently ended ({ended.length})
            </h2>
            <div className="mt-4 space-y-3 opacity-70">
              {ended.map((a) => (
                <Entry key={a.id} a={a} />
              ))}
            </div>
          </>
        )}
      </div>
    </main>
  );
}