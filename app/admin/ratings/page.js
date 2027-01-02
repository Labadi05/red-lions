import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { getAllRatings } from "@/lib/ratings";
import { isKeeper, statLabels, tierLabel } from "@/lib/ratingCalc";

export const dynamic = "force-dynamic";

const TIER_STYLE = {
  bronze: "bg-amber-900/60 text-amber-200",
  silver: "bg-slate-600/50 text-slate-100",
  gold: "bg-yellow-600/40 text-yellow-200",
  lion: "bg-red-700/50 text-yellow-200",
};

function RatingsTable({ title, players, labels }) {
  if (players.length === 0) return null;
  return (
    <section className="mt-8">
      <h2 className="text-xl font-semibold text-red-500">{title}</h2>
      <div className="mt-3 overflow-x-auto rounded-xl border border-neutral-800">
        <table className="w-full min-w-[640px] text-sm">
          <thead className="bg-neutral-900 text-xs text-neutral-400">
            <tr>
              <th className="px-3 py-3 text-left">Player</th>
              <th className="px-3 py-3 text-center">OVR</th>
              <th className="px-3 py-3 text-center">Tier</th>
              {labels.map((l) => (
                <th key={l} className="px-2 py-3 text-center">
                  {l}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {players.map((p) => (
              <tr key={p.id} className="border-t border-neutral-800">
                <td className="px-3 py-3">
                  <span className="font-black text-red-600">{p.number}</span> {p.name}
                  {!p.rated && (
                    <span className="ms-2 text-xs text-neutral-500">not rated yet</span>
                  )}
                </td>
                <td className="px-3 py-3 text-center text-lg font-black">{p.overall}</td>
                <td className="px-3 py-3 text-center">
                  <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${TIER_STYLE[p.tier]}`}>
                    {tierLabel(p.tier)}
                  </span>
                </td>
                {p.stats.map((v, i) => (
                  <td key={i} className="px-2 py-3 text-center text-neutral-300">
                    {v}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export default async function AdminRatingsPage() {
  await requireAdmin("ratings");

  const all = getAllRatings();
  const keepers = all.filter((p) => isKeeper(p.position));
  const outfield = all.filter((p) => !isKeeper(p.position));

  return (
    <main className="min-h-screen bg-neutral-950 px-6 py-12 text-white">
      <div className="mx-auto max-w-4xl">
        <Link href="/admin" className="text-sm text-red-400 hover:underline">
          ← Dashboard
        </Link>
        <h1 className="mt-4 text-4xl font-bold">Player ratings ⭐</h1>
        <p className="mt-2 text-neutral-400">
          The stats behind each player&apos;s card. The overall rating (OVR) is calculated
          automatically from the six stats and the player&apos;s position.
        </p>

        <RatingsTable title="Outfield players" players={outfield} labels={statLabels("Defender")} />
        <RatingsTable title="Goalkeepers" players={keepers} labels={statLabels("Goalkeeper")} />
      </div>
    </main>
  );
}
