"use client";

import { useActionState } from "react";
import { useT, useLang } from "@/components/I18nProvider";
import BirthdayFields from "@/components/BirthdayFields";
import { saveMyInfo } from "@/app/portal/info-actions";

const input =
  "mt-1 w-full rounded-lg border border-[#1c3a29] bg-[#050d08] px-3 py-2 text-sm outline-none focus:border-gold";

const KNOWN = ["birthday", "date", "phone"];

export default function MyInfoForm({ birthday, phone }) {
  const t = useT();
  const lang = useLang();
  const [state, formAction, pending] = useActionState(saveMyInfo, null);

  const locale = lang === "ar" ? "ar-MA-u-nu-latn" : "en-GB";
  const months = Array.from({ length: 12 }, (_, i) =>
    new Date(Date.UTC(2000, i, 1)).toLocaleDateString(locale, { month: "long", timeZone: "UTC" })
  );

  return (
    <form action={formAction} className="space-y-4">
      <BirthdayFields
        defaultValue={birthday}
        months={months}
        monthLabel={t("info.month")}
        dayLabel={t("info.day")}
        className={input}
      />

      <div>
        <label className="block text-sm text-neutral-300">{t("info.phone")}</label>
        <input
          name="phone"
          defaultValue={phone}
          dir="ltr"
          inputMode="tel"
          maxLength={22}
          className={input}
        />
        <p className="mt-1 text-xs text-neutral-400">{t("info.phoneHint")}</p>
      </div>

      {state?.error && (
        <p className="text-sm text-red-400">
          {t(`info.error.${KNOWN.includes(state.error) ? state.error : "generic"}`)}
        </p>
      )}
      {state?.ok && <p className="text-sm text-green-400">{t("info.ok")}</p>}

      <button
        type="submit"
        disabled={pending}
        className="rounded-full bg-red-600 px-6 py-2 text-sm font-bold hover:bg-red-500 disabled:opacity-50"
      >
        {pending ? t("info.saving") : t("info.save")}
      </button>
    </form>
  );
}