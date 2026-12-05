"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { runBackup } from "@/lib/backup";

export async function backupNow() {
  await requireAdmin();
  try {
    const name = await runBackup();
    revalidatePath("/admin/backup");
    return { ok: `Saved ${name} ✓` };
  } catch (err) {
    console.error("Manual backup failed:", err);
    return { error: "Backup failed. Check the terminal for details." };
  }
}