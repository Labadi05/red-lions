"use client";

import { useActionState } from "react";
import { useT } from "@/components/I18nProvider";
import { AWAY_KINDS } from "@/lib/availabilityKinds";
import { addAvailability } from "@/app/portal/availability-actions";

const input =
  "mt-1 w-full rounded-lg border border-[#1c3a29] bg-[#050d08] px-3 py-2 text-sm outline-none focus:border-gold";

const KNOWN = ["kind", "start", "end", "endRequired", "range", "long", "many"];

export default function AvailabilityForm({ today }) {
  const t = useT();
  const [state, formAction, pending] = useActionState(addAvailability, null);

  return (
    <form action={formAction} className="space-y-3">
      <div className="flex flex-wrap gap-5 text-sm">
        {Object.entries(AWAY_KINDS).map(([key, k], i) => (
          <label key={key} className="flex items-center gap-2">
            <input type="radio" name="kind" value={key} defaultChecked={i === 0} />
            {k.icon} {t(`avail.kind.${key}`)}
          </label>
        ))}
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label className="block text-sm text-neutral-300">{t("avail.from")}</label>
          <input type="date" name="start" required defaultValue={today} className={input} />
        </div>
        <div>
          <label className="block text-sm text-neutral-300">{t("avail.to")}</label>
          <input type="date" name="end" className={input} />
        </div>
      </div>
      <p className="text-xs text-neutral-400">{t("avail.toHint")}</p>

      <div>
        <label className="block text-sm text-neutral-300">{t("avail.note")}</label>
        <input name="note" maxLength={200} className={input} />
      </div>

      {state?.error && (
        <p className="text-sm text-red-400">
          {t(`avail.error.${KNOWN.includes(state.error) ? state.error : "generic"}`)}
        </p>
      )}
      {state?.ok && <p className="text-sm text-green-400">{t("avail.ok")}</p>}

      <button
        type="submit"
        disabled={pending}
        className="rounded-full bg-red-600 px-6 py-2 text-sm font-bold hover:bg-red-500 disabled:opacity-50"
      >
        {pending ? t("avail.saving") : t("avail.save")}
      </button>
    </form>
  );
}