"use client";

import { useActionState, useState } from "react";
import { AREAS, parsePerms } from "@/lib/permissions";
import { saveAdminAccess } from "./actions";

export default function AdminAccessForm({ userId, title, perms }) {
  const [state, formAction, pending] = useActionState(saveAdminAccess, null);
  const [chosen, setChosen] = useState(() => parsePerms(perms));

  const toggle = (key) =>
    setChosen((c) => (c.includes(key) ? c.filter((k) => k !== key) : [...c, key]));

  return (
    <form
      action={formAction}
      className="rounded-xl border border-neutral-800 bg-neutral-900 p-4"
    >
      <input type="hidden" name="userId" value={userId} />

      <div className="flex flex-wrap items-center gap-3">
        <span className="font-semibold">🛡️ {title}</span>
        <button
          type="button"
          onClick={() => setChosen(AREAS.map((a) => a.key))}
          className="ml-auto rounded-lg border border-neutral-700 px-3 py-1 text-xs hover:border-red-600"
        >
          Select all
        </button>
        <button
          type="button"
          onClick={() => setChosen([])}
          className="rounded-lg border border-neutral-700 px-3 py-1 text-xs hover:border-red-600"
        >
          None
        </button>
      </div>

      <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {AREAS.map((a) => (
          <label key={a.key} className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              name="area"
              value={a.key}
              checked={chosen.includes(a.key)}
              onChange={() => toggle(a.key)}
            />
            {a.icon} {a.label}
          </label>
        ))}
      </div>

      <div className="mt-4 flex items-center gap-3">
        <button
          type="submit"
          disabled={pending}
          className="rounded-full bg-red-600 px-5 py-1.5 text-sm font-semibold hover:bg-red-500 disabled:opacity-50"
        >
          {pending ? "Saving..." : "Save access"}
        </button>
        {state?.ok && <span className="text-sm text-green-400">{state.ok}</span>}
        {state?.error && <span className="text-sm text-red-400">{state.error}</span>}
      </div>
    </form>
  );
}