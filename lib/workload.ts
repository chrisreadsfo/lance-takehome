import { hotel, isDirty, isDone, minutes } from "./hotel";
import type { Board, Room, WorkKind } from "./types";

export function onShift(board: Board) {
  return hotel.housekeepers.filter((h) => !board.offShift.includes(h.id));
}

/**
 * The page's core question, per room: does it need a housekeeper?
 * Yes if it's dirty and nobody on shift has it — including rooms still on
 * someone who went home.
 */
export function needsHousekeeper(room: Room, board: Board) {
  return isDirty(room) && (!room.assignee || board.offShift.includes(room.assignee));
}

export const openRooms = (board: Board) => board.rooms.filter((r) => needsHousekeeper(r, board));

export function workKind(room: Room, board: Board): WorkKind {
  if (isDone(room)) return "done";
  return board.autoAssigned.includes(room.number) ? "auto" : "todo";
}

/** A housekeeper's rooms today in display order: done, to do, auto-assigned. */
export function roomsFor(housekeeperId: string, board: Board) {
  const order: Record<WorkKind, number> = { done: 0, todo: 1, auto: 2 };
  return board.rooms
    .filter((room) => room.assignee === housekeeperId)
    .map((room) => ({ room, kind: workKind(room, board) }))
    .sort((a, b) => order[a.kind] - order[b.kind] || a.room.number.localeCompare(b.room.number));
}

/** Minutes used (done + to do) and floors still being worked, per housekeeper. */
export function workload(board: Board) {
  const usedMin: Record<string, number> = {};
  const floors: Record<string, Set<number>> = {};
  for (const h of hotel.housekeepers) {
    usedMin[h.id] = 0;
    floors[h.id] = new Set();
  }
  for (const r of board.rooms) {
    if (!r.assignee || !(r.assignee in usedMin)) continue;
    usedMin[r.assignee] += minutes(r);
    if (isDirty(r)) floors[r.assignee].add(r.floor);
  }
  return { usedMin, floors };
}
