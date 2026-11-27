"use server";

import { revalidatePath } from "next/cache";
import db from "@/lib/db";
import { getSession } from "@/lib/session";
import { parseBirthday, parsePhone } from "@/lib/personalInfo";

// Returns short codes that the form translates
export async function saveMyInfo(prevState, formData) {
  const session = await getSession();
  if (!session) return { error: "generic" };

  const me = db.prepare("SELECT player_id FROM users WHERE id = ?").get(session.uid);
  if (!me?.player_id) return { error: "generic" };

  const birthday = parseBirthday(formData.get("month"), formData.get("day"));
  if (birthday.error) return { error: birthday.error };

  const phone = parsePhone(formData.get("phone"));
  if (phone.error) return { error: phone.error };

  db.prepare("UPDATE players SET birthday = ?, phone = ? WHERE id = ?").run(
    birthday.value,
    phone.value,
    me.player_id
  );

  revalidatePath("/portal");
  revalidatePath("/admin/info");
  return { ok: true };
}