import Link from "next/link";
import db from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { EQUIPMENT_KINDS } from "@/lib/equipmentKinds";
import EquipmentForm from "./EquipmentForm";
import { updateEquipmentNote, returnEquipment, deleteEquipment } from "./actions";

export const dynamic = "force-dynamic";

const itemName = (h) => h.name || EQUIPMENT_KINDS[h.kind]?.label || "Item";

function Hold({ h }) {
  return (
    <div className="rounded-xl border border-neutral-800 bg-neutral-900 p-4">
      <div className="flex flex-wrap items-center gap-3">
        <span className="text-2xl">{EQUIPMENT_KINDS[h.kind]?.icon ?? "📦"}</span>
        <div className="min-w-0 flex-1">
          <div className="font-semibold">
            {itemName(h)}
            {h.qty > 1 && <span className="text-neutral-400"> ×{h.qty}</span>}
            <span className="text-sm font-normal text-neutral-400">
              {" "}
              · <span className="text-red-500">{h.number}</span> {h.player_name}
            </span>
          </div>
          <div className="text-xs text-neutral-500">Since {h.since}</div>
        </div>
        <form action={returnEquipment}>
          <input type="hidden" name="id" value={h.id} />
          <button className="rounded-lg border border-green-900 px-3 py-1 text-xs text-green-400 hover:bg-green-950">
            ✓ Returned
          </button>
        </form>
        <form action={deleteEquipment}>
          <input type="hidden" name="id" value={h.id} />
          <button className="rounded-lg border border-red-900 px-3 py-1 text-xs text-red-400 hover:bg-red-950">
            Delete
          </button>
        </form>
      </div>
      <form action={updateEquipmentNote} className="mt-3 flex gap-2">
        <input type="hidden" name="id" value={h.id} />
        <input
          name="note"
          defaultValue={h.note}
          maxLength={300}
          placeholder="Note for the player…"
          className="flex-1 rounded-lg border border-neutral-700 bg-neutral-950 px-3 py-1.5 text-sm outline-none focus:border-red-600"
        />
        <button className="rounded-lg border border-neutral-700 px-3 py-1 text-xs hover:border-red-600">
          Save note
        </button>
      </form>
    </div>
  );
}

export default async function AdminEquipmentPage() {
  await requireAdmin("equipment");

  const players = db
    .prepare("SELECT id, number, name FROM players ORDER BY CAST(number AS INTEGER)")
    .all();

  const base = `SELECT h.*, p.number, p.name AS player_name
                FROM equipment_holds h JOIN players p ON p.id = h.player_id`;
  const active = db.prepare(`${base} WHERE h.returned_at IS NULL ORDER BY h.kind, h.id`).all();
  const returned = db
    .prepare(`${base} WHERE h.returned_at IS NOT NULL ORDER BY h.returned_at DESC, h.id DESC LIMIT 10`)
    .all();

  return (
    <main className="min-h-screen bg-neutral-950 px-6 py-12 text-white">
      <div className="mx-auto max-w-3xl">
        <Link href="/admin" className="text-sm text-red-400 hover:underline">
          ← Dashboard
        </Link>
        <h1 className="mt-4 text-4xl font-bold">Team equipment 🎽</h1>
        <p className="mt-2 text-neutral-400">
          Who has the bibs, balls and other team materials. Only you and that player see it:
          he gets a card in his portal with your note. Players with nothing see nothing.
        </p>

        <h2 className="mt-8 text-xl font-semibold text-red-500">Give to a player</h2>
        <div className="mt-4">
          <EquipmentForm players={players} />
        </div>

        <h2 className="mt-12 text-xl font-semibold text-red-500">
          With players now ({active.length})
        </h2>
        <div className="mt-4 space-y-3">
          {active.length === 0 && (
            <p className="text-neutral-500">Everything is back with the team.</p>
          )}
          {active.map((h) => (
            <Hold key={h.id} h={h} />
          ))}
        </div>

        {returned.length > 0 && (
          <>
            <h2 className="mt-12 text-xl font-semibold text-neutral-400">Recently returned</h2>
            <div className="mt-4 space-y-2 opacity-70">
              {returned.map((h) => (
                <div
                  key={h.id}
                  className="flex flex-wrap items-center gap-3 rounded-xl border border-neutral-800 bg-neutral-900 px-4 py-3 text-sm"
                >
                  <span>{EQUIPMENT_KINDS[h.kind]?.icon ?? "📦"}</span>
                  <span className="flex-1">
                    {itemName(h)}
                    {h.qty > 1 && ` ×${h.qty}`} · {h.number} {h.player_name}
                  </span>
                  <span className="text-xs text-neutral-500">returned {h.returned_at}</span>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </main>
  );
}