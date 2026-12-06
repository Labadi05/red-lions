import fs from "fs";
import path from "path";
import AdmZip from "adm-zip";
import { requireAdmin } from "@/lib/auth";
import { runBackup, BACKUP_DIR, UPLOADS_DIR } from "@/lib/backup";

export async function GET() {
  await requireAdmin();

  try {
    const dbName = await runBackup();

    const zip = new AdmZip();
    zip.addLocalFile(path.join(BACKUP_DIR, dbName));
    if (fs.existsSync(UPLOADS_DIR)) {
      zip.addLocalFolder(UPLOADS_DIR, "uploads");
    }

    const zipName = dbName.replace(/\.db$/, "") + "-FULL.zip";
    return new Response(zip.toBuffer(), {
      headers: {
        "Content-Type": "application/zip",
        "Content-Disposition": `attachment; filename="${zipName}"`,
        "Cache-Control": "no-store",
      },
    });
  } catch (err) {
    console.error("Full backup failed:", err);
    return new Response("Backup failed", { status: 500 });
  }
}