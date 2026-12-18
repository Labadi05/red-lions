import { redirect } from "next/navigation";
import db from "@/lib/db";
import { getSession } from "@/lib/session";
import { hasPermission } from "@/lib/permissions";

// Call this at the top of any admin page or action.
// Pass the area name to also require that permission: requireAdmin("money")
export async function requireAdmin(area) {
  const session = await getSession();
  if (!session) redirect("/login");

  const user = db.prepare("SELECT * FROM users WHERE id = ?").get(session.uid);
  if (!user || user.role !== "admin") redirect("/portal");
  if (area && !hasPermission(user, area)) redirect("/admin");
  return user;
}
// Owner-only pages and actions (admin roles, backups)
export async function requireOwner() {
  const user = await requireAdmin();
  if (!user.is_owner) redirect("/admin");
  return user;
}