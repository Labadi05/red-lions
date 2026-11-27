"use server";

import { revalidatePath } from "next/cache";
import db from "@/lib/db";
import { getSession } from "@/lib/session";
import { nowInJinzhou } from "@/lib/format";
import { sendPush } from "@/lib/push";
import { AWAY_KINDS } from "@/lib/availabilityKinds";

const DAY = 86400000;

function validDate(s) {
  return /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(s));
}

function refresh() {
  revalidatePath("/portal");
  revalidatePath("/admin/availability");
  revalidatePath("/admin/events");
}

// Returns short codes that the form translates
export async function addAvailability(prevState, formData) {
  const session = await getSession();
  if (!session) return { error: "generic" };

  const me = db
    .prepare(
      `SELECT u.player_id, p.name
       FROM users u LEFT JOIN players p ON p.id = u.player_id
       WHERE u.id = ?`
    )
    .get(session.uid);
  if (!me?.player_id) return { error: "generic" };

  const kind = String(formData.get("kind") || "");
  const start = String(formData.get("start") || "");
  const end = String(formData.get("end") || "");
  const note = String(formData.get("note") || "").trim().slice(0, 200);

  if (!AWAY_KINDS[kind]) return { error: "kind" };
  if (!validDate(start)) return { error: "start" };
  if (end && !validDate(end)) return { error: "end" };
  if (kind === "away" && !end) return { error: "endRequired" };
  if (end && end < start) return { error: "range" };
  if (end && (Date.parse(end) - Date.parse(start)) / DAY > 366) return { error: "long" };

  const today = nowInJinzhou().slice(0, 10);
  const open = db
    .prepare(
      "SELECT COUNT(*) AS n FROM availability WHERE player_id = ? AND (end_date IS NULL OR end_date >= ?)"
    )
    .get(me.player_id, today).n;
  if (open >= 10) return { error: "many" };

  db.prepare(
    "INSERT INTO availability (player_id, kind, start_date, end_date, note) VALUES (?, ?, ?, ?, ?)"
  ).run(me.player_id, kind, start, end || null, note);

  // Tell the captain
  const captain = db.prepare("SELECT id FROM players WHERE is_captain = 1").get();
  if (captain && captain.id !== me.player_id) {
    void sendPush({
      playerIds: [captain.id],
      build: (t) => ({
        title: t("push.availability"),
        body: `${me.name}: ${t(`avail.kind.${kind}`)} (${start}${end ? ` → ${end}` : ""})`,
        url: "/admin/availability",
        tag: "availability",
      }),
    }).catch(() => {});
  }

  refresh();
  return { ok: true };
}

// "I'm back": ends the entry yesterday (or removes it if it had not started yet)
export async function endAvailability(formData) {
  const session = await getSession();
  if (!session) return;

  const me = db.prepare("SELECT player_id FROM users WHERE id = ?").get(session.uid);
  if (!me?.player_id) return;

  const id = Number(formData.get("id"));
  const row = db
    .prepare("SELECT * FROM availability WHERE id = ? AND player_id = ?")
    .get(id, me.player_id);
  if (!row) return;

  const today = nowInJinzhou().slice(0, 10);
  const yesterday = new Date(Date.parse(today) - DAY).toISOString().slice(0, 10);

  if (row.start_date > yesterday) {
    db.prepare("DELETE FROM availability WHERE id = ?").run(id);
  } else if (!row.end_date || row.end_date > yesterday) {
    db.prepare("UPDATE availability SET end_date = ? WHERE id = ?").run(yesterday, id);
  }

  refresh();
}