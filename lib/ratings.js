import db from "@/lib/db";
import { clampStat, overallOf, tierOf, DEFAULT_STAT } from "@/lib/ratingCalc";

const FOOTS = ["right", "left", "both"];

function intOrNull(value, min, max) {
  if (value === "" || value === null || value === undefined) return null;
  const n = Math.round(Number(value));
  return Number.isFinite(n) && n >= min && n <= max ? n : null;
}
function stars(value, fallback = 3) {
  const n = Math.round(Number(value));
  return Number.isFinite(n) ? Math.min(5, Math.max(1, n)) : fallback;
}

// Turns a database row into the object the pages and cards use
function shape(row) {
  const stats = [1, 2, 3, 4, 5, 6].map((i) => (row[`stat${i}`] ?? DEFAULT_STAT));
  const overall = overallOf(row.position, stats);
  return {
    id: row.id,
    number: row.number,
    name: row.name,
    position: row.position,
    photo: row.photo,
    is_captain: row.is_captain,
    birthday: row.birthday ?? null,
    rated: row.rated === 1,
    stats,
    overall,
    tier: tierOf(overall),
    foot: row.foot ?? "right",
    weakFoot: row.weak_foot ?? 3,
    skillMoves: row.skill_moves ?? 3,
    heightCm: row.height_cm ?? null,
    weightKg: row.weight_kg ?? null,
    updatedAt: row.updated_at ?? null,
  };
}

const SELECT = `
  SELECT p.id, p.number, p.name, p.position, p.photo, p.is_captain, p.birthday,
         r.stat1, r.stat2, r.stat3, r.stat4, r.stat5, r.stat6,
         r.foot, r.weak_foot, r.skill_moves, r.height_cm, r.weight_kg, r.updated_at,
         CASE WHEN r.player_id IS NULL THEN 0 ELSE 1 END AS rated
  FROM players p
  LEFT JOIN player_ratings r ON r.player_id = p.id`;

// Every player, with a rating (players nobody has rated yet get the default 50s)
export function getAllRatings() {
  return db.prepare(`${SELECT} ORDER BY CAST(p.number AS INTEGER)`).all().map(shape);
}

export function getRating(playerId) {
  const row = db.prepare(`${SELECT} WHERE p.id = ?`).get(Number(playerId));
  return row ? shape(row) : null;
}

// Saves (or updates) one player's ratings. Values are cleaned so the database never
// holds anything outside the allowed ranges.
export function saveRating(playerId, input) {
  const id = Number(playerId);
  if (!db.prepare("SELECT id FROM players WHERE id = ?").get(id)) return false;

  const s = (i) => clampStat(input.stats?.[i]);
  const foot = FOOTS.includes(input.foot) ? input.foot : "right";

  db.prepare(
    `INSERT INTO player_ratings
       (player_id, stat1, stat2, stat3, stat4, stat5, stat6,
        foot, weak_foot, skill_moves, height_cm, weight_kg, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)
     ON CONFLICT(player_id) DO UPDATE SET
       stat1 = excluded.stat1, stat2 = excluded.stat2, stat3 = excluded.stat3,
       stat4 = excluded.stat4, stat5 = excluded.stat5, stat6 = excluded.stat6,
       foot = excluded.foot, weak_foot = excluded.weak_foot,
       skill_moves = excluded.skill_moves, height_cm = excluded.height_cm,
       weight_kg = excluded.weight_kg, updated_at = CURRENT_TIMESTAMP`
  ).run(
    id, s(0), s(1), s(2), s(3), s(4), s(5),
    foot, stars(input.weakFoot), stars(input.skillMoves),
    intOrNull(input.heightCm, 100, 230), intOrNull(input.weightKg, 30, 200)
  );
  return true;
}
