import db from "@/lib/db";
import { nowInJinzhou } from "@/lib/format";

// Who is injured or away on a given day ("YYYY-MM-DD"), keyed by player id
export function getUnavailableMap(date) {
  const rows = db
    .prepare(
      `SELECT player_id, kind, note, start_date, end_date FROM availability
       WHERE start_date <= ? AND (end_date IS NULL OR end_date >= ?)
       ORDER BY id DESC`
    )
    .all(date, date);

  const map = {};
  for (const r of rows) if (!map[r.player_id]) map[r.player_id] = r;
  return map;
}

// The same, keyed by shirt number (used by the event cards)
export function getUnavailableByNumber(date) {
  const rows = db
    .prepare(
      `SELECT p.number, av.kind, av.note
       FROM availability av JOIN players p ON p.id = av.player_id
       WHERE av.start_date <= ? AND (av.end_date IS NULL OR av.end_date >= ?)
       ORDER BY av.id DESC`
    )
    .all(date, date);

  const map = {};
  for (const r of rows) if (!map[r.number]) map[r.number] = r;
  return map;
}

// A player's current and upcoming entries (for the portal)
export function getMyAvailability(userId) {
  const user = db.prepare("SELECT player_id FROM users WHERE id = ?").get(userId);
  if (!user?.player_id) return [];

  const today = nowInJinzhou().slice(0, 10);
  return db
    .prepare(
      `SELECT * FROM availability
       WHERE player_id = ? AND (end_date IS NULL OR end_date >= ?)
       ORDER BY start_date`
    )
    .all(user.player_id, today);
}