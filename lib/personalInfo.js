const DAYS_IN_MONTH = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

// Month and day from the form -> "MM-DD", or null if both are empty, or { error }
export function parseBirthday(monthRaw, dayRaw) {
  const m = String(monthRaw ?? "").trim();
  const d = String(dayRaw ?? "").trim();

  if (m === "" && d === "") return { value: null };
  if (m === "" || d === "") return { error: "birthday" };

  const mn = Number(m);
  const dn = Number(d);
  if (
    !Number.isInteger(mn) ||
    !Number.isInteger(dn) ||
    mn < 1 ||
    mn > 12 ||
    dn < 1 ||
    dn > DAYS_IN_MONTH[mn - 1]
  ) {
    return { error: "date" };
  }
  return { value: `${String(mn).padStart(2, "0")}-${String(dn).padStart(2, "0")}` };
}

export function parsePhone(raw) {
  const s = String(raw ?? "").trim();
  if (s === "") return { value: "" };
  if (!/^\+?[0-9][0-9 ()\-]{5,19}$/.test(s)) return { error: "phone" };
  return { value: s };
}