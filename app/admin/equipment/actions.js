"use server";

import { revalidatePath } from "next/cache";
import db from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { EQUIPMENT_KINDS } from "@/lib/equipmentKinds";
import { nowInJinzhou } from "@/lib/format";

function refresh() {
  revalidatePath("/admin/equipment");
  revalidatePath("/portal");
}

export async function assignEquipment(prevState, formData) {
  await requireAdmin("equipment");

  const playerId = Number(formData.get("playerId"));
  const kind = String(formData.get("kind") || "");
  const name = String(formData.get("name") || "").trim().slice(0, 60);
  const qty = Math.round(Number(formData.get("qty")) || 1);
  const note = String(formData.get("note") || "").trim().slice(0, 300);

  if (!db.prepare("SELECT id FROM players WHERE id = ?").get(playerId)) {
    return { error: "Choose a player." };
  }
  if (!EQUIPMENT_KINDS[kind]) return { error: "Choose what he has." };
  if (kind === "other" && !name) return { error: "Type the name of the item." };
  if (qty < 1 || qty > 99) return { error: "Quantity must be between 1 and 99." };

  db.prepare(
    `INSERT INTO equipment_holds (player_id, kind, name, qty, note, since)
     VALUES (?, ?, ?, ?, ?, ?)`
  ).run(playerId, kind, kind === "other" ? name : "", qty, note, nowInJinzhou().slice(0, 10));

  refresh();
  return { ok: "Saved ✓" };
}

export async function updateEquipmentNote(formData) {
  await requireAdmin("equipment");
  const note = String(formData.get("note") || "").trim().slice(0, 300);
  db.prepare("UPDATE equipment_holds SET note = ? WHERE id = ?").run(
    note,
    Number(formData.get("id"))
  );
  refresh();
}

export async function returnEquipment(formData) {
  await requireAdmin("equipment");
  db.prepare(
    "UPDATE equipment_holds SET returned_at = ? WHERE id = ? AND returned_at IS NULL"
  ).run(nowInJinzhou().slice(0, 10), Number(formData.get("id")));
  refresh();
}

export async function deleteEquipment(formData) {
  await requireAdmin("equipment");
  db.prepare("DELETE FROM equipment_holds WHERE id = ?").run(Number(formData.get("id")));
  refresh();
}