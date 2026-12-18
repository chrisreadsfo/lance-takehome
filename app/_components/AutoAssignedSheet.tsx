"use client";

import { RoomRow } from "@/components/RoomRow";
import { Avatar, Icon, Sheet } from "@/components/ui";
import { plural } from "@/lib/format";
import { groupByFloor, housekeeperById } from "@/lib/hotel";
import type { Board } from "@/lib/types";
import { workKind } from "@/lib/workload";

/**
 * Review auto-assigned rooms by floor, each with who got it. Tap a room to change it; it
 * stays on this list until "Looks good".
 */
export function AutoAssignedSheet({
  board,
  onOpenRoom,
  onLooksGood,
  onClose,
}: {
  board: Board;
  onOpenRoom: (room: string) => void;
  onLooksGood: () => void;
  onClose: () => void;
}) {
  const items = board.rooms.filter((r) => board.autoAssigned.includes(r.number)).map((room) => ({ room }));

  return (
    <Sheet title={`${plural(items.length, "room")} auto-assigned`} sub="Tap a room to reassign it." onClose={onClose}>
      {groupByFloor(items).map(([floor, rooms]) => (
        <div key={floor}>
          <p className="mt-2 text-micro font-semibold tracking-wide text-ink-subtle uppercase">Floor {floor}</p>
          <ul className="divide-y divide-line">
            {rooms.map(({ room }) => {
              const h = housekeeperById(room.assignee!)!;
              return (
                <li key={room.number}>
                  <RoomRow room={room} kind={workKind(room, board)} onClick={() => onOpenRoom(room.number)} trailing={<Avatar initials={h.initials} color={h.color} size="xs" />} />
                </li>
              );
            })}
          </ul>
        </div>
      ))}

      <div className="sticky bottom-0 mt-2 bg-canvas pt-2 pb-1">
        <button onClick={onLooksGood} className="flex h-12 w-full items-center justify-center gap-1.5 rounded-full bg-auto text-base font-semibold text-white active:opacity-90">
          <Icon.Check /> Looks good
        </button>
      </div>
    </Sheet>
  );
}
