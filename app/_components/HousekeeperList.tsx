"use client";

import { useState } from "react";
import { RoomRow } from "@/components/RoomRow";
import { Avatar, Icon, LoadBar } from "@/components/ui";
import { fmtMin } from "@/lib/format";
import { groupByFloor, hotel, isDone, minutes } from "@/lib/hotel";
import type { Board, Housekeeper } from "@/lib/types";
import { onShift, roomsFor, workload } from "@/lib/workload";

/** Today's housekeepers: one compact row each (time free or over, floors); tap for their workload bar and rooms. */
export function HousekeeperList({ board, onOpenRoom }: { board: Board; onOpenRoom: (room: string) => void }) {
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const crew = onShift(board);
  const offShift = hotel.housekeepers.filter((h) => board.offShift.includes(h.id));
  const { usedMin } = workload(board);
  const freeMin = crew.reduce((a, h) => a + Math.max(0, h.capacityMin - usedMin[h.id]), 0);

  return (
    <section className="mt-6">
      <div className="flex items-baseline justify-between px-4">
        <h2 className="text-base font-bold">Housekeepers</h2>
        <span className="text-meta text-ink-subtle tabular-nums">
          {crew.length} on shift · {fmtMin(freeMin)} free
        </span>
      </div>
      <ul className="mt-1">
        {[...crew, ...offShift].map((h) => (
          <HousekeeperRow
            key={h.id}
            housekeeper={h}
            board={board}
            isOffShift={offShift.includes(h)}
            isExpanded={expandedId === h.id}
            onToggle={() => setExpandedId(expandedId === h.id ? null : h.id)}
            onOpenRoom={onOpenRoom}
          />
        ))}
      </ul>
    </section>
  );
}

function HousekeeperRow({
  housekeeper: h,
  board,
  isOffShift,
  isExpanded,
  onToggle,
  onOpenRoom,
}: {
  housekeeper: Housekeeper;
  board: Board;
  isOffShift: boolean;
  isExpanded: boolean;
  onToggle: () => void;
  onOpenRoom: (room: string) => void;
}) {
  const rooms = roomsFor(h.id, board);
  const doneCount = rooms.filter((r) => r.kind === "done").length;
  const freeMin = h.capacityMin - rooms.reduce((a, r) => a + minutes(r.room), 0);
  const floors = [...new Set(rooms.filter((r) => !isDone(r.room)).map((r) => r.room.floor))].sort();
  const floorLabel = describeFloors(floors, isOffShift);

  return (
    <li className={`border-b border-line last:border-b-0 ${isOffShift ? "opacity-55" : ""}`}>
      <button onClick={onToggle} aria-expanded={isExpanded} className="flex w-full items-center gap-3 px-4 py-3 text-left active:bg-surface-2/60">
        <Avatar initials={h.initials} color={h.color} size="sm" />
        <div className="min-w-0 flex-1">
          <div className="flex items-baseline justify-between gap-2">
            <span className="truncate text-base font-semibold">{h.name}</span>
            <span className="flex shrink-0 items-center gap-1 text-meta">
              {!isOffShift &&
                (freeMin < 0 ? (
                  <span className="font-semibold text-danger">{fmtMin(freeMin)} over shift</span>
                ) : (
                  <span className="text-ink-muted">{fmtMin(freeMin)} free</span>
                ))}
              <span className="text-ink-subtle">
                <Icon.Chevron open={isExpanded} />
              </span>
            </span>
          </div>
          <p className="truncate text-meta text-ink-subtle">{floorLabel}</p>
        </div>
      </button>

      {isExpanded && (
        <div className="pr-4 pb-3 pl-16">
          <LoadBar segments={rooms.map((r) => ({ key: r.room.number, min: minutes(r.room), kind: r.kind }))} capacity={h.capacityMin} />
          <p className="mt-1.5 text-meta text-ink-muted">
            {doneCount} of {rooms.length} rooms done · Shift {h.shift}
          </p>
          {rooms.length === 0 && <p className="mt-1 text-meta text-ink-subtle">No rooms yet.</p>}
          {groupByFloor(rooms).map(([floor, items]) => (
            <div key={floor}>
              <p className="mt-2 text-micro font-semibold tracking-wide text-ink-subtle uppercase">Floor {floor}</p>
              <ul className="divide-y divide-line">
                {items.map(({ room, kind }) => (
                  <li key={room.number}>
                    <RoomRow room={room} kind={kind} onClick={() => onOpenRoom(room.number)} />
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

function describeFloors(floors: number[], isOffShift: boolean) {
  if (isOffShift) return "Went home";
  if (floors.length === 0) return "No rooms left";
  return `${floors.length === 1 ? "Floor" : "Floors"} ${floors.join(", ")}`;
}
