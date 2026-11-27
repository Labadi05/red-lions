"use client";

import { useActionState } from "react";
import BirthdayFields from "@/components/BirthdayFields";
import { saveInfoAdmin } from "./actions";

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

const input =
  "mt-1 w-full rounded-lg border border-neutral-700 bg-neutral-950 px-2 py-1.5 text-sm outline-none focus:border-red-600";

export default function InfoRow({ player, days }) {
  const [state, formAction, pending] = useActionState(saveInfoAdmin, null);
  const digits = (player.phone || "").replace(/\D/g, "");

  return (
    <form
      action={formAction}
      className="rounded-xl border border-neutral-800 bg-neutral-900 p-4"
    >
      <input type="hidden" name="playerId" value={player.id} />

      <div className="flex flex-wrap items-center gap-3">
        <span className="w-8 font-black text-red-600">{player.number}</span>
        <span className="min-w-[8rem] flex-1 font-medium">{player.name}</span>
        {days !== null && days <= 30 && (
          <span className="rounded-full bg-gold px-2 py-0.5 text-xs font-bold text-neutral-950">
            {days === 0 ? "🎂 Today" : days === 1 ? "🎂 Tomorrow" : `🎂 in ${days} days`}
          </span>
        )}
      </div>

      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <BirthdayFields
          defaultValue={player.birthday ?? ""}
          months={MONTHS}
          monthLabel="Month"
          dayLabel="Day"
          className={input}
        />
        <div>
          <label className="block text-sm text-neutral-300">Phone</label>
          <input
            name="phone"
            defaultValue={player.phone}
            dir="ltr"
            inputMode="tel"
            maxLength={22}
            className={input}
          />
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <button
          type="submit"
          disabled={pending}
          className="rounded-lg bg-red-600 px-4 py-1.5 text-sm font-semibold hover:bg-red-500 disabled:opacity-50"
        >
          {pending ? "Saving..." : "Save"}
        </button>
        {digits && (
          <>
            <a
              href={`tel:${player.phone.replace(/[^\d+]/g, "")}`}
              className="rounded-lg border border-neutral-700 px-3 py-1.5 text-xs hover:border-red-600"
            >
              📞 Call
            </a>
            <a
              href={`https://wa.me/${digits}`}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-lg border border-neutral-700 px-3 py-1.5 text-xs hover:border-red-600"
            >
              💬 WhatsApp
            </a>
          </>
        )}
        {state?.error && <span className="text-sm text-red-400">{state.error}</span>}
        {state?.ok && <span className="text-sm text-green-400">{state.ok}</span>}
      </div>
    </form>
  );
}