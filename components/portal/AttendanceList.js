"use client";

import { useState } from "react";
import { useT } from "@/components/I18nProvider";

const PREVIEW = 5;

export default function AttendanceList({ items }) {
  const t = useT();
  const [open, setOpen] = useState(false);
  const shown = open ? items : items.slice(0, PREVIEW);

  return (
    <div className="mt-5">
      <div className="space-y-2">
        {shown.map((h, i) => (
          <div key={i} className="flex items-center gap-3 text-sm">
            <span>{h.icon}</span>
            <span className="flex-1 truncate">{h.title}</span>
            <span className="text-xs text-neutral-500">{h.when}</span>
            <span className="text-xs text-neutral-500">{h.said}</span>
            <span
              className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
                h.attended ? "bg-green-900 text-green-300" : "bg-red-900 text-red-300"
              }`}
            >
              {h.attended ? t("portal.came") : t("portal.missed")}
            </span>
          </div>
        ))}
      </div>

      {items.length > PREVIEW && (
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="mt-4 w-full rounded-full border border-[#1c3a29] py-2 text-xs font-semibold text-neutral-300 hover:border-gold"
        >
          {open ? t("portal.showLess") : `${t("portal.showAll")} (${items.length})`}
        </button>
      )}
    </div>
  );
}