import db from "@/lib/db";
import { nowInJinzhou } from "@/lib/format";
import { sendPush } from "@/lib/push";
import { getBirthdays } from "@/lib/birthdays";
import { runBackup } from "@/lib/backup";

function getSetting(key) {
  return db.prepare("SELECT value FROM site_settings WHERE key = ?").get(key)?.value ?? "";
}

function setSetting(key, value) {
  db.prepare(
    `INSERT INTO site_settings (key, value) VALUES (?, ?)
     ON CONFLICT(key) DO UPDATE SET value = excluded.value`
  ).run(key, value);
}

async function backupTick() {
  try {
    const today = nowInJinzhou().slice(0, 10);
    if (getSetting("backup_last") === today) return; // already done today
    setSetting("backup_last", today);
    await runBackup();
  } catch (err) {
    setSetting("backup_last", ""); // try again at the next check
    console.error("Backup failed:", err);
  }
}

async function tick() {
 await backupTick();

  try {
    const now = nowInJinzhou(); // "YYYY-MM-DDTHH:MM"
    const today = now.slice(0, 10);
    const hour = Number(now.slice(11, 13));

    if (hour < 8) return; // never before 08:00 in Jinzhou
    if (getSetting("bday_alerts") !== "1") return; // the captain switched it off
    if (getSetting("bday_last") === today) return; // already sent today

    // Mark it first, so a restart can never send it twice
    setSetting("bday_last", today);

    const names = getBirthdays()
      .filter((b) => b.days === 0)
      .map((b) => b.name);
    if (names.length === 0) return;

    await sendPush({
      build: (t) => ({
        title: t("push.birthday"),
        body: names.join(", "),
        url: "/portal",
        tag: "birthday",
      }),
    });
  } catch {
    // The next check will try again tomorrow; never crash the site
  }
}

export function startScheduler() {
  if (globalThis.__rlScheduler) return;
  globalThis.__rlScheduler = true;

  setTimeout(tick, 30_000);
  setInterval(tick, 10 * 60_000);
}