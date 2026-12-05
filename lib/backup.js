import fs from "fs";
import path from "path";
import db from "@/lib/db";
import { nowInJinzhou } from "@/lib/format";

const backupDir = path.join(process.cwd(), "data", "backups");
const KEEP = 14; // how many daily backups to keep

export function listBackups() {
  if (!fs.existsSync(backupDir)) return [];
  return fs
    .readdirSync(backupDir)
    .filter((f) => /^redlions-.*\.db$/.test(f))
    .sort()
    .reverse() // newest first
    .map((name) => ({
      name,
      size: fs.statSync(path.join(backupDir, name)).size,
    }));
}

export async function runBackup() {
  fs.mkdirSync(backupDir, { recursive: true });
  const stamp = nowInJinzhou().replace("T", "_").replace(":", "-");
  const file = path.join(backupDir, `redlions-${stamp}.db`);
  await db.backup(file);

  // Delete the oldest backups beyond KEEP
  for (const old of listBackups().slice(KEEP)) {
    fs.unlinkSync(path.join(backupDir, old.name));
  }
  return path.basename(file);
}