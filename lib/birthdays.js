import db from "@/lib/db";
import { nowInJinzhou } from "@/lib/format";

const isLeap = (y) => (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;

// Days from today until this "MM-DD" next comes round (0 = today)
export function daysUntil(md, today) {
  const [y, m, d] = today.split("-").map(Number);
  const [bm, bd] = md.split("-").map(Number);

  // Someone born on 29 February celebrates on 28 February in other years
  const at = (year) =>
    bm === 2 && bd === 29 && !isLeap(year) ? Date.UTC(year, 1, 28) : Date.UTC(year, bm - 1, bd);

  const start = Date.UTC(y, m - 1, d);
  let next = at(y);
  if (next < start) next = at(y + 1);
  return Math.round((next - start) / 86400000);
}

// Everyone who has saved a birthday, soonest first
export function getBirthdays() {
  const today = nowInJinzhou().slice(0, 10);
  return db
    .prepare(
      "SELECT id, number, name, photo, birthday FROM players WHERE birthday IS NOT NULL AND birthday != ''"
    )
    .all()
    .map((p) => ({ ...p, days: daysUntil(p.birthday, today) }))
    .sort((a, b) => a.days - b.days || a.name.localeCompare(b.name));
}