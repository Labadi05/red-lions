import fs from "fs";
import path from "path";
import db from "@/lib/db";
import { nowInJinzhou } from "@/lib/format";

export const BACKUP_DIR = path.join(process.cwd(), "data", "backups");
const KEEP = 14; // how many daily backups to keep

export function listBackups() {
  if (!fs.existsSync(BACKUP_DIR)) return [];
  return fs
    .readdirSync(BACKUP_DIR)
    .filter((f) => /^redlions-.*\.db$/.test(f))
    .sort()
    .reverse() // newest first
    .map((name) => ({
      name,
      size: fs.statSync(path.join(BACKUP_DIR, name)).size,
    }));
}

export async function runBackup() {
  fs.mkdirSync(BACKUP_DIR, { recursive: true });
  const stamp = nowInJinzhou().replace("T", "_").replace(":", "-");
  const file = path.join(BACKUP_DIR, `redlions-${stamp}.db`);
  await db.backup(file);

  // Delete the oldest backups beyond KEEP
  for (const old of listBackups().slice(KEEP)) {
    fs.unlinkSync(path.join(BACKUP_DIR, old.name));
  }
  return path.basename(file);
}