"use client";

import { SyncStatus } from "@/app/_components/SyncStatus";
import { Icon } from "@/components/ui";
import { fmtMin, listNames, plural } from "@/lib/format";
import { firstName, isDirty, isDone, minutes, typeLabel } from "@/lib/hotel";
import type { Board } from "@/lib/types";
import { needsHousekeeper, onShift, openRooms, workload } from "@/lib/workload";
import { autoAssignAllOpenRooms, rankHousekeepersFor } from "@/app/_assignment/assign";

/**
 * The page's job in one card: does every room have a housekeeper, and is the
 * crew's time OK? Open rooms are listed with a one-tap suggestion; anything the
 * app auto-assigned is flagged for review.
 */
export function StatusCard({
  board,
  onAssign,
  onAutoAssign,
  onOpenRoom,
  onReviewAutoAssigned,
}: {
  board: Board;
  onAssign: (room: string, housekeeper: string) => void;
  onAutoAssign: () => void;
  onOpenRoom: (room: string) => void;
  onReviewAutoAssigned: () => void;
}) {
  const open = openRooms(board);
  const crew = onShift(board);
  const { usedMin } = workload(board);
  const overShift = crew.filter((h) => usedMin[h.id] > h.capacityMin);
  const allWell = open.length === 0 && overShift.length === 0;
  // Peace of mind in plain numbers: every room that needs (or needed) a clean today, and how many have someone.
  const today = board.rooms.filter((r) => isDirty(r) || isDone(r));
  const assigned = today.filter((r) => !needsHousekeeper(r, board)).length;

  // Suggestions come from one plan for all open rooms — the same one Auto-assign
  // applies — so two rooms never both suggest someone who only has time for one.
  const plan = autoAssignAllOpenRooms(board);
  const suggestionFor = (roomNumber: string) => {
    const planned = plan.rooms.find((r) => r.number === roomNumber)!;
    if (!planned.assignee) return undefined;
    const fits = rankHousekeepersFor(planned, plan).find((c) => c.id === planned.assignee)?.fits ?? false;
    return { id: planned.assignee, fits };
  };

  return (
    <section className={`rounded-2xl border p-4 ${allWell ? "border-line" : "border-danger/30"}`}>
      <div className="flex items-center gap-2.5">
        <span
          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${allWell ? "bg-ok-wash text-ok" : "bg-danger-wash text-danger"}`}
        >
          <span className="relative flex size-2">
            <span className={`absolute inline-flex size-full animate-ping rounded-full opacity-50 ${allWell ? "bg-ok" : "bg-danger"}`} />
            <span className={`relative size-2 rounded-full ${allWell ? "bg-ok" : "bg-danger"}`} />
          </span>
          {allWell ? "All is well" : "Needs attention"}
        </span>
        <SyncStatus />
        <h2 className="ml-auto text-xs font-semibold tracking-wide text-ink-subtle uppercase">Mission control</h2>
      </div>

      <ul className="mt-3 space-y-2">
        <StatusLine ok={open.length === 0} detail={`${assigned} of ${today.length} rooms assigned`}>
          {open.length === 0 ? "Every room has a housekeeper" : `${plural(open.length, "room")} ${verb(open.length, "needs", "need")} a housekeeper`}
        </StatusLine>
        {overShift.length > 0 && (
          <StatusLine ok={false}>
            {listNames(overShift.map((h) => `${firstName(h.id)} is ${fmtMin(usedMin[h.id] - h.capacityMin)}`))} over shift
          </StatusLine>
        )}
        {board.autoAssigned.length > 0 && (
          <li>
            <button onClick={onReviewAutoAssigned} className="flex w-full items-center gap-2.5 text-left active:opacity-60">
              <span className="grid size-6 shrink-0 place-items-center rounded-full bg-auto-wash text-auto">
                <Icon.LanceMark size={12} />
              </span>
              <span className="min-w-0 flex-1 text-base font-semibold">Auto-assigned {plural(board.autoAssigned.length, "room")}</span>
              <span className="shrink-0 text-sm font-semibold text-auto">Review</span>
            </button>
          </li>
        )}
      </ul>

      {open.length > 0 && (
        <>
          <ul className="mt-3 divide-y divide-line border-t border-line">
            {open.map((room) => {
              const best = suggestionFor(room.number);
              return (
                <li key={room.number} className="flex items-center gap-2 py-2">
                  <button
                    onClick={() => onOpenRoom(room.number)}
                    aria-label={`Room ${room.number}: details and options`}
                    className="flex min-h-11 min-w-0 flex-1 items-center gap-3 text-left active:opacity-60"
                  >
                    <span className="text-base font-bold text-danger tabular-nums">{room.number}</span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm">
                        {typeLabel(room.type)} · {minutes(room)} min
                      </span>
                      <span className={`block text-meta ${best && !best.fits ? "font-medium text-danger" : "text-ink-subtle"}`}>
                        {best && !best.fits ? "Every option goes over shift" : "Details and options"}
                      </span>
                    </span>
                    <span className="shrink-0 text-ink-subtle">
                      <Icon.ChevronRight />
                    </span>
                  </button>
                  {best && (
                    <button
                      onClick={() => onAssign(room.number, best.id)}
                      className="h-10 shrink-0 rounded-full border border-line px-3.5 text-sm font-semibold active:bg-surface-2"
                    >
                      Give to {firstName(best.id)}
                    </button>
                  )}
                </li>
              );
            })}
          </ul>
          {crew.length > 0 && open.length > 1 && (
            <button
              onClick={onAutoAssign}
              className="mt-2 flex h-12 w-full items-center justify-center gap-2 rounded-full bg-auto text-base font-semibold text-white active:opacity-90"
            >
              <Icon.LanceMark /> Auto-assign {open.length === 2 ? "both" : `all ${open.length}`}
            </button>
          )}
          {crew.length === 0 && <p className="mt-2 text-meta text-ink-muted">No one is on shift to take them.</p>}
        </>
      )}
    </section>
  );
}

const verb = (n: number, one: string, many: string) => (n === 1 ? one : many);

function StatusLine({ ok, detail, children }: { ok: boolean; detail?: string; children: React.ReactNode }) {
  return (
    <li className="flex items-start gap-2.5">
      <span className={`mt-px grid size-6 shrink-0 place-items-center rounded-full text-white ${ok ? "bg-ok" : "bg-danger"}`}>
        {ok ? <Icon.Check size={14} /> : <Icon.Alert />}
      </span>
      <span className="min-w-0">
        <span className={`block text-base font-semibold ${ok ? "" : "text-danger"}`}>{children}</span>
        {detail && <span className="block text-sm font-medium text-ink tabular-nums">{detail}</span>}
      </span>
    </li>
  );
}
