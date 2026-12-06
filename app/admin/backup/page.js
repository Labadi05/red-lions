import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { listBackups } from "@/lib/backup";
import BackupButton from "./BackupButton";

export const dynamic = "force-dynamic";

export default async function AdminBackupPage() {
  await requireAdmin();
  const backups = listBackups();

  return (
    <main className="min-h-screen bg-neutral-950 px-6 py-12 text-white">
      <div className="mx-auto max-w-3xl">
        <Link href="/admin" className="text-sm text-red-400 hover:underline">
          ← Dashboard
        </Link>
        <h1 className="mt-4 text-4xl font-bold">Backups 💾</h1>
        <p className="mt-2 text-neutral-400">
          A backup is made automatically every day: the database (the newest 14
          are kept) and a copy of all photos and clips. Download everything now
          and then and keep it somewhere safe off the server.
        </p>

        <div className="mt-6">
          <BackupButton />
          <div className="mt-4">
            <a
              href="/admin/backup/download-all"
              className="inline-block rounded-full border border-neutral-700 px-5 py-2 text-sm font-semibold hover:border-red-600"
            >
              📦 Download everything (database + photos &amp; clips)
            </a>
          </div>
        </div>

        <div className="mt-8 space-y-2">
          {backups.length === 0 ? (
            <p className="text-sm text-neutral-500">No backups yet.</p>
          ) : (
            backups.map((b) => (
              <div
                key={b.name}
                className="flex items-center justify-between rounded-xl border border-neutral-800 bg-neutral-900 px-4 py-3"
              >
                <div>
                  <p className="text-sm font-medium">{b.name}</p>
                  <p className="text-xs text-neutral-500">
                    {Math.max(1, Math.round(b.size / 1024))} KB
                  </p>
                </div>
                <a
                  href={`/admin/backup/download/${b.name}`}
                  className="rounded-full border border-neutral-700 px-4 py-1.5 text-xs font-semibold hover:border-red-600"
                >
                  ⬇ Download
                </a>
              </div>
            ))
          )}
        </div>

        <p className="mt-6 text-xs text-neutral-500">
          ⚠️ A backup contains everything, including password hashes and phone
          numbers. Never share it or put it on GitHub.
        </p>
      </div>
    </main>
  );
}
