"use client";

import { useActionState } from "react";
import { backupNow } from "./actions";

export default function BackupButton() {
  const [state, formAction, pending] = useActionState(backupNow, null);

  return (
    <form action={formAction} className="flex flex-wrap items-center gap-3">
      <button
        type="submit"
        disabled={pending}
        className="rounded-full bg-red-600 px-5 py-2 text-sm font-semibold hover:bg-red-500 disabled:opacity-50"
      >
        {pending ? "Backing up…" : "💾 Back up now"}
      </button>
      {state?.ok && <span className="text-sm text-green-400">{state.ok}</span>}
      {state?.error && <span className="text-sm text-red-400">{state.error}</span>}
    </form>
  );
}