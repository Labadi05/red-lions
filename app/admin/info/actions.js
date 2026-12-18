"use server";

import { revalidatePath } from "next/cache";
import db from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { parseBirthday, parsePhone } from "@/lib/personalInfo";

const MESSAGES = {
  birthday: "Choose both the month and the day, or leave both empty.",
  date: "That date does not exist.",
  phone: "That phone number does not look right.",
};

function refresh() {
  revalidatePath("/admin/info");
  revalidatePath("/portal");
}

export async function saveInfoAdmin(prevState, formData) {
  await requireAdmin("info");

  const playerId = Number(formData.get("playerId"));
  if (!db.prepare("SELECT id FROM players WHERE id = ?").get(playerId)) {
    return { error: "Player not found." };
  }

  const birthday = parseBirthday(formData.get("month"), formData.get("day"));
  if (birthday.error) return { error: MESSAGES[birthday.error] };

  const phone = parsePhone(formData.get("phone"));
  if (phone.error) return { error: MESSAGES[phone.error] };

  db.prepare("UPDATE players SET birthday = ?, phone = ? WHERE id = ?").run(
    birthday.value,
    phone.value,
    playerId
  );

  refresh();
  return { ok: "Saved ✓" };
}

// The optional "birthday today" phone alert
export async function toggleBirthdayAlerts(formData) {
  await requireAdmin("info");
  const on = formData.get("on") === "1" ? "1" : "0";

  db.prepare(
    `INSERT INTO site_settings (key, value) VALUES ('bday_alerts', ?)
     ON CONFLICT(key) DO UPDATE SET value = excluded.value`
  ).run(on);

  refresh();
}