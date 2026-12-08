"use client";

import { useActionState, useState } from "react";
import { EQUIPMENT_KINDS } from "@/lib/equipmentKinds";
import { assignEquipment } from "./actions";

const input =
  "mt-1 w-full rounded-lg border border-neutral-700 bg-neutral-950 px-3 py-2 text-sm outline-none focus:border-red-600";

export default function EquipmentForm({ players }) {
  const [state, formAction, pending] = useActionState(assignEquipment, null);
  const [kind, setKind] = useState("bibs");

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
          <label className="block text-sm text-neutral-400">Item</label>
          <select
            name="kind"
            value={kind}
            onChange={(e) => setKind(e.target.value)}
            className={input}
          >
            {Object.entries(EQUIPMENT_KINDS).map(([key, k]) => (
              <option key={key} value={key}>
                {k.icon} {k.label}
              </option>
            ))}
          </select>
        </div>
        {kind === "other" && (
          <div>
            <label className="block text-sm text-neutral-400">Item name</label>
            <input name="name" maxLength={60} className={input} />
          </div>
        )}
        <div>
          <label className="block text-sm text-neutral-400">How many</label>
          <input type="number" name="qty" min={1} max={99} defaultValue={1} className={input} />
        </div>
      </div>

      <label className="mt-3 block text-sm text-neutral-400">
        Note for the player (e.g. &quot;Bring it to the next match&quot;, &quot;Wash the bibs&quot;)
      </label>
      <input name="note" maxLength={300} className={input} />

      {state?.error && <p className="mt-3 text-sm text-red-400">{state.error}</p>}
      {state?.ok && <p className="mt-3 text-sm text-green-400">{state.ok}</p>}

      <button
        type="submit"
        disabled={pending}
        className="mt-4 rounded-full bg-red-600 px-6 py-2 font-semibold hover:bg-red-500 disabled:opacity-50"
      >
        {pending ? "Saving..." : "Give to player"}
      </button>
    </form>
  );
}