"use server";

import { revalidatePath } from "next/cache";
import db from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { AWAY_KINDS } from "@/lib/availabilityKinds";

const DAY = 86400000;

function validDate(s) {
  return /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(s));
}

function refresh() {
  revalidatePath("/admin/availability");
  revalidatePath("/admin/events");
  revalidatePath("/portal");
}

export async function addAvailabilityAdmin(prevState, formData) {
  await requireAdmin("availability");

  const playerId = Number(formData.get("playerId"));
  const kind = String(formData.get("kind") || "");
  const start = String(formData.get("start") || "");
  const end = String(formData.get("end") || "");
  const note = String(formData.get("note") || "").trim().slice(0, 200);

  if (!db.prepare("SELECT id FROM players WHERE id = ?").get(playerId)) {
    return { error: "Choose a player." };
  }
  if (!AWAY_KINDS[kind]) return { error: "Choose injured or away." };
  if (!validDate(start)) return { error: "Choose the start date." };
  if (end && !validDate(end)) return { error: "That end date is not valid." };
  if (kind === "away" && !end) return { error: "For a trip, choose the return date." };
  if (end && end < start) return { error: "The end date must be on or after the start date." };
  if (end && (Date.parse(end) - Date.parse(start)) / DAY > 366) {
    return { error: "That is too long (one year at most)." };
  }

  db.prepare(
    "INSERT INTO availability (player_id, kind, start_date, end_date, note) VALUES (?, ?, ?, ?, ?)"
  ).run(playerId, kind, start, end || null, note);

  refresh();
  return { ok: "Added ✓" };
}

export async function deleteAvailabilityAdmin(formData) {
  await requireAdmin("availability");
  db.prepare("DELETE FROM availability WHERE id = ?").run(Number(formData.get("id")));
  refresh();
}