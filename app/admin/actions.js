"use server";

import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";
import db from "@/lib/db";
import { requireAdmin, requireOwner } from "@/lib/auth";
import { AREAS } from "@/lib/permissions";

export async function saveAccount(prevState, formData) {
  await requireAdmin();

  const me = await requireAdmin("accounts");
  const playerId = Number(formData.get("playerId"));
  const username = String(formData.get("username") || "").trim().toLowerCase();
  const password = String(formData.get("password") || "");

  if (!/^[a-z0-9_]{3,20}$/.test(username)) {
    return { error: "Username: 3-20 letters, numbers or _ only." };
  }
   if (password.length < 8) {
    return { error: "Password must be at least 8 characters." };
  }

  const player = db.prepare("SELECT id FROM players WHERE id = ?").get(playerId);
  if (!player) return { error: "Player not found." };

  const existing = db.prepare("SELECT id, role FROM users WHERE player_id = ?").get(playerId);
  if (existing?.role === "admin" && !me.is_owner && existing.id !== me.id) {
    return { error: "Only the captain can change an admin's login." };
  }

  const hash = bcrypt.hashSync(password, 10);
  if (existing) {
    db.prepare(
      "UPDATE users SET username = ?, password_hash = ?, pwv = pwv + 1 WHERE id = ?"
    ).run(
      username,
      hash,
      existing.id
    );
  } else {
    db.prepare(
      "INSERT INTO users (username, password_hash, role, player_id) VALUES (?, ?, 'player', ?)"
    ).run(username, hash, playerId);
  }

  revalidatePath("/admin");
  return { ok: `Saved. Username: ${username}` };
}

export async function setAdminRole(formData) {
  await requireOwner();

  const userId = Number(formData.get("userId"));
  const makeAdmin = formData.get("makeAdmin") === "1";

  const target = db.prepare("SELECT id, is_owner FROM users WHERE id = ?").get(userId);
  if (!target || target.is_owner) return; // the owner's role can't be changed

    db.prepare("UPDATE users SET role = ?, perms = '' WHERE id = ?").run(
    makeAdmin ? "admin" : "player",
    userId
  );
}

export async function saveAdminAccess(prevState, formData) {
  await requireOwner();

  const userId = Number(formData.get("userId"));
  const target = db
    .prepare("SELECT id, role, is_owner FROM users WHERE id = ?")
    .get(userId);
  if (!target || target.is_owner || target.role !== "admin") {
    return { error: "Admin not found." };
  }

  const valid = AREAS.map((a) => a.key);
  const chosen = formData.getAll("area").map(String).filter((k) => valid.includes(k));

  db.prepare("UPDATE users SET perms = ? WHERE id = ?").run(chosen.join(","), userId);
  revalidatePath("/admin");
  return { ok: "Saved ✓" };
}