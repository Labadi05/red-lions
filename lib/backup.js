import fs from "fs";
import path from "path";
import db from "@/lib/db";
import { nowInJinzhou } from "@/lib/format";

export const BACKUP_DIR = path.join(process.cwd(), "data", "backups");
export const UPLOADS_DIR = path.join(process.cwd(), "data", "uploads");
const MIRROR_DIR = path.join(BACKUP_DIR, "uploads");
const KEEP = 14; // how many daily database backups to keep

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

// Copies new upload files into data/backups/uploads.
// Files already copied are skipped, and files deleted later stay in the
// mirror, so an accidental delete can be undone.
export function mirrorUploads() {
  if (!fs.existsSync(UPLOADS_DIR)) return;
  fs.mkdirSync(MIRROR_DIR, { recursive: true });
  fs.cpSync(UPLOADS_DIR, MIRROR_DIR, {
    recursive: true,
    force: false,
    errorOnExist: false,
  });
}

export async function runBackup() {
  fs.mkdirSync(BACKUP_DIR, { recursive: true });
  const stamp = nowInJinzhou().replace("T", "_").replace(":", "-");
  const file = path.join(BACKUP_DIR, `redlions-${stamp}.db`);
  await db.backup(file);

  mirrorUploads();

  // Delete the oldest database backups beyond KEEP
  for (const old of listBackups().slice(KEEP)) {
    fs.unlinkSync(path.join(BACKUP_DIR, old.name));
  }
  return path.basename(file);
}