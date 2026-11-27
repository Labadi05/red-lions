"use client";

import { useActionState } from "react";
import { AWAY_KINDS } from "@/lib/availabilityKinds";
import { addAvailabilityAdmin } from "./actions";

const input =
  "mt-1 w-full rounded-lg border border-neutral-700 bg-neutral-950 px-3 py-2 text-sm outline-none focus:border-red-600";

export default function AvailabilityAdminForm({ players, today }) {
  const [state, formAction, pending] = useActionState(addAvailabilityAdmin, null);

  return (
    <form
      action={formAction}
      className="rounded-xl border border-neutral-800 bg-neutral-900 p-5"
    >
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label className="block text-sm text-neutral-400">Player</label>
          <select name="playerId" required className={input}>
            <option value="">Choose…</option>
            {players.map((p) => (
              <option key={p.id} value={p.id}>
                {p.number} · {p.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm text-neutral-400">Type</label>
          <select name="kind" defaultValue="injured" className={input}>
            {Object.entries(AWAY_KINDS).map(([key, k]) => (
              <option key={key} value={key}>
                {k.icon} {k.label}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm text-neutral-400">From</label>
          <input type="date" name="start" required defaultValue={today} className={input} />
        </div>
        <div>
          <label className="block text-sm text-neutral-400">Until (empty = until further notice)</label>
          <input type="date" name="end" className={input} />
        </div>
      </div>

      <label className="mt-3 block text-sm text-neutral-400">Note (only you see it)</label>
      <input name="note" maxLength={200} className={input} />

      {state?.error && <p className="mt-3 text-sm text-red-400">{state.error}</p>}
      {state?.ok && <p className="mt-3 text-sm text-green-400">{state.ok}</p>}

      <button
        type="submit"
        disabled={pending}
        className="mt-4 rounded-full bg-red-600 px-6 py-2 font-semibold hover:bg-red-500 disabled:opacity-50"
      >
        {pending ? "Saving..." : "Add"}
      </button>
    </form>
  );
}