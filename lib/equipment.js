import db from "@/lib/db";

// Only the logged-in player's own active items: nobody else's.
export function getMyEquipment(userId) {
  const user = db.prepare("SELECT player_id FROM users WHERE id = ?").get(userId);
  if (!user?.player_id) return [];
  return db
    .prepare(
      `SELECT id, kind, name, qty, note, since
       FROM equipment_holds
       WHERE player_id = ? AND returned_at IS NULL
       ORDER BY id DESC`
    )
    .all(user.player_id);
}