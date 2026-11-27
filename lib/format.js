export const TYPES = {
  training: { label: "Training", icon: "🏃" },
  match: { label: "Match", icon: "⚽" },
  meeting: { label: "Meeting", icon: "🗣️" },
};

// "2026-10-25T19:00" -> "Sun 25 Oct · 19:00" (or the Arabic version with lang = "ar")
export function formatWhen(s, lang = "en") {
  const d = new Date(s + ":00Z");
  const locale = lang === "ar" ? "ar-MA-u-nu-latn" : "en-GB";
  const day = d.toLocaleDateString(locale, {
    weekday: "short",
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  });
  return `${day} · ${s.slice(11, 16)}`;
}

// Current time in Jinzhou (UTC+8) in the same format as stored events
export function nowInJinzhou() {
  return new Date(Date.now() + 8 * 3600 * 1000).toISOString().slice(0, 16);
}

// "11-25" -> "25 November" (or the Arabic version with lang = "ar")
export function formatDayMonth(md, lang = "en") {
  const [m, d] = md.split("-").map(Number);
  const locale = lang === "ar" ? "ar-MA-u-nu-latn" : "en-GB";
  return new Date(Date.UTC(2000, m - 1, d)).toLocaleDateString(locale, {
    day: "numeric",
    month: "long",
    timeZone: "UTC",
  });
}