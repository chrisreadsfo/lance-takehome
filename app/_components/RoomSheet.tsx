"use client";

import { useState } from "react";
import { RoomDetails } from "@/components/RoomDetails";
import { RoomRow } from "@/components/RoomRow";
import { Avatar, Icon, LoadBar, Sheet, type Segment } from "@/components/ui";
import { fmtMin, plural } from "@/lib/format";
import { firstName, groupByFloor, housekeeperById, isDirty, minutes } from "@/lib/hotel";
import type { Board, Room } from "@/lib/types";
import { roomsFor } from "@/lib/workload";
import { rankHousekeepersFor, type Candidate } from "@/app/_assignment/assign";

const freeLabel = (min: number) => (min >= 0 ? `${fmtMin(min)} free` : `${fmtMin(min)} over shift`);

/**
 * One room: its details first, then (if it still needs cleaning) who could
 * take it — ranked, with the effect on their time. Unassigning is the rare
 * case, so it sits at the bottom.
 */
export function RoomSheet({
  roomNumber,
  board,
  onAssign,
  onUnassign,
  onClose,
}: {
  roomNumber: string;
  board: Board;
  onAssign: (room: string, housekeeper: string) => void;
  onUnassign: (room: string) => void;
  onClose: () => void;
}) {
  const [peekingAt, setPeekingAt] = useState<string | null>(null);
  const room = board.rooms.find((r) => r.number === roomNumber);
  if (!room) return null;

  const canReassign = isDirty(room);
  const ranked = canReassign ? rankHousekeepersFor(room, board) : [];
  const current = ranked.find((c) => c.id === room.assignee);
  const others = ranked.filter((c) => c.id !== room.assignee);
  const everyOptionGoesOver = others.length > 0 && others.every((c) => !c.fits);

  const title = canReassign ? `Who cleans ${room.number}?` : `Room ${room.number}`;
  const sub = room.assignee ? `Assigned to ${housekeeperById(room.assignee)?.name}` : "No housekeeper yet";

  return (
    <Sheet title={title} sub={sub} onClose={onClose}>
      <RoomDetails room={room} defaultExpanded={!canReassign} />

      {canReassign && (
        <section className="mt-5">
          <p className="text-micro font-semibold tracking-wide text-ink-subtle uppercase">{current ? "Give it to" : "Who takes it"}</p>
          {everyOptionGoesOver && <p className="mt-2 rounded-lg bg-danger-wash px-3 py-2 text-meta font-medium text-danger">Every option goes over shift.</p>}
          <ul className="divide-y divide-line">
            {others.map((c, i) => (
              <GiveToRow
                key={c.id}
                candidate={c}
                room={room}
                board={board}
                bestFit={i === 0 && c.fits}
                isPeeking={peekingAt === c.id}
                onPeek={() => setPeekingAt(peekingAt === c.id ? null : c.id)}
                onGive={() => onAssign(room.number, c.id)}
              />
            ))}
          </ul>
          {others.length === 0 && <p className="py-3 text-meta text-ink-subtle">No one else is on shift.</p>}
        </section>
      )}

      {current && (
        <div className="mt-4 border-t border-line pt-4 pb-1 text-center">
          <button onClick={() => onUnassign(room.number)} className="text-sm font-semibold text-danger active:opacity-60">
            Unassign from {firstName(current.id)}
          </button>
          <p className="mt-1 text-xs text-ink-subtle">Stays open until you give it to someone.</p>
        </div>
      )}
    </Sheet>
  );
}

/** One row under "Give it to": a housekeeper, their time now vs after, and a Give button. Tap the person to see their other rooms. */
function GiveToRow({
  candidate: c,
  room,
  board,
  bestFit,
  isPeeking,
  onPeek,
  onGive,
}: {
  candidate: Candidate;
  room: Room;
  board: Board;
  bestFit: boolean;
  isPeeking: boolean;
  onPeek: () => void;
  onGive: () => void;
}) {
  const h = housekeeperById(c.id)!;
  const theirRooms = roomsFor(h.id, board);
  const roomsNow = theirRooms.filter((x) => x.room.number !== room.number).length;
  const segments: Segment[] = theirRooms.map((x) => ({ key: x.room.number, min: minutes(x.room), kind: x.kind }));
  segments.push({ key: "this-room", min: minutes(room), kind: "auto" });

  return (
    <li className="py-3">
      <div className="flex items-center gap-3">
        <button onClick={onPeek} aria-expanded={isPeeking} className="flex min-w-0 flex-1 items-center gap-3 text-left active:opacity-70">
          <Avatar initials={h.initials} color={h.color} size="sm" />
          <span className="min-w-0 flex-1">
            <span className="flex items-center gap-1.5">
              <span className="truncate text-base font-semibold">{h.name}</span>
              {bestFit && <span className="shrink-0 rounded-full bg-auto-wash px-2 py-0.5 text-micro font-semibold text-auto">Best fit</span>}
              <span className="shrink-0 text-ink-subtle">
                <Icon.Chevron open={isPeeking} />
              </span>
            </span>
            <span className="mt-1.5 block">
              <LoadBar segments={segments} capacity={h.capacityMin} />
            </span>
            <span className="mt-1.5 grid grid-cols-2 gap-3 text-meta">
              <span>
                <span className="block text-ink-subtle">Now</span>
                <span className="block font-medium text-ink-muted">
                  {plural(roomsNow, "room")} · {freeLabel(c.freeMin)}
                </span>
              </span>
              <span>
                <span className="block text-ink-subtle">After</span>
                <span className={`block font-semibold ${c.fits ? "text-ink" : "text-danger"}`}>
                  {plural(roomsNow + 1, "room")} · {freeLabel(c.freeAfterMin)}
                </span>
                <span className="block text-ink-subtle">{c.sameFloor ? `Already on floor ${room.floor}` : `Adds floor ${room.floor}`}</span>
              </span>
            </span>
          </span>
        </button>
        <button
          onClick={onGive}
          className={`shrink-0 rounded-full px-4 py-2 text-sm font-semibold active:scale-95 ${bestFit ? "bg-ink text-on-ink" : "border border-line"}`}
        >
          Give
        </button>
      </div>

      {isPeeking && (
        <div className="mt-2 pl-12">
          {theirRooms.length === 0 && <p className="text-meta text-ink-subtle">No rooms yet.</p>}
          {groupByFloor(theirRooms).map(([floor, items]) => (
            <div key={floor}>
              <p className="mt-1 text-micro font-semibold tracking-wide text-ink-subtle uppercase">Floor {floor}</p>
              <ul className="divide-y divide-line">
                {items.map(({ room: r, kind }) => (
                  <li key={r.number}>
                    <RoomRow room={r} kind={kind} />
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}
    </li>
  );
}
