import fs from "fs/promises";
import path from "path";
import { requireAdmin } from "@/lib/auth";
import { BACKUP_DIR } from "@/lib/backup";

export async function GET(request, { params }) {
  await requireAdmin();
  const { name } = await params;

  // Only our own generated names: no folders, no tricks
  if (!/^redlions-\d{4}-\d{2}-\d{2}_\d{2}-\d{2}\.db$/.test(name)) {
    return new Response("Not found", { status: 404 });
  }

  try {
    const data = await fs.readFile(path.join(BACKUP_DIR, name));
    return new Response(data, {
      headers: {
        "Content-Type": "application/octet-stream",
        "Content-Disposition": `attachment; filename="${name}"`,
        "Cache-Control": "no-store",
      },
    });
  } catch {
    return new Response("Not found", { status: 404 });
  }
}