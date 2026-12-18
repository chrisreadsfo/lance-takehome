/**
 * The brains: who should clean which room.
 *
 * LPT — "Longest Processing Time first", the classic scheduling rule:
 *   take the biggest rooms first, and give each to whoever has used the least
 *   of their shift. On its own, proven within 4/3 of the best possible balance.
 * Plus our second criterion, floors: being on the room's floor already counts
 * as a small head start, so sections stay together when it barely costs balance.
 * Then a repair pass removes any overshift it caused, if someone else has room.
 * Existing work is never moved. Deterministic, no AI — every pick can be explained.
 */
import { housekeeperById, minutes } from "@/lib/hotel";
import type { Board, Room } from "@/lib/types";
import { onShift, openRooms, workload } from "@/lib/workload";

/** One housekeeper, as an option for one room. */
export type Candidate = {
  id: string;
  freeMin: number; // shift minutes left without this room
  freeAfterMin: number; // shift minutes left if they take it (negative = over shift)
  fits: boolean;
  sameFloor: boolean;
  /** Share of their shift used if they take it, minus the floor bonus. Lower is better. */
  score: number;
};

/**
 * Already being on the room's floor is worth this share of a shift (~45 min of 5h).
 * Measured on the start-of-day board: 15% keeps everyone on 2 floors and within
 * 3 points of each other; 20%+ puts each person on one floor but the balance
 * spread jumps to ~20 points; 5% scatters people over 3–4 floors.
 */
const SAME_FLOOR_BONUS = 0.15;

/**
 * Everyone on shift, best option first, for one room (ignoring whoever has it now):
 * people it fits come first, then the lowest share of their shift used after taking it.
 */
export function rankHousekeepersFor(room: Room, board: Board): Candidate[] {
  const { usedMin, floors } = workload(setAssignee(board, room.number, null));
  const roomMin = minutes(room);

  return onShift(board)
    .map((h) => {
      const freeMin = h.capacityMin - usedMin[h.id];
      const sameFloor = floors[h.id].has(room.floor);
      const shareUsedAfter = (usedMin[h.id] + roomMin) / h.capacityMin;
      return {
        id: h.id,
        freeMin,
        freeAfterMin: freeMin - roomMin,
        fits: freeMin >= roomMin,
        sameFloor,
        score: shareUsedAfter - (sameFloor ? SAME_FLOOR_BONUS : 0),
      };
    })
    .sort((a, b) => Number(b.fits) - Number(a.fits) || a.score - b.score);
}

function setAssignee(board: Board, roomNumber: string, housekeeperId: string | null): Board {
  return { ...board, rooms: board.rooms.map((r) => (r.number === roomNumber ? { ...r, assignee: housekeeperId } : r)) };
}

const without = (list: string[], roomNumber: string) => list.filter((n) => n !== roomNumber);

/**
 * LPT: biggest rooms first, each to its best option; then repair any overshift.
 * Marks the rooms auto-assigned (for review).
 * Returns the same board if there's nothing to do or nobody on shift.
 */
function autoAssign(board: Board, rooms: Room[]): Board {
  if (rooms.length === 0 || onShift(board).length === 0) return board;

  const ordered = [...rooms].sort((a, b) => minutes(b) - minutes(a) || a.floor - b.floor || a.number.localeCompare(b.number));
  let next = board;
  for (const room of ordered) next = setAssignee(next, room.number, rankHousekeepersFor(room, next)[0].id);

  const batch = ordered.map((r) => r.number);
  next = removeAvoidableOvershift(next, batch);
  return {
    ...next,
    autoAssigned: [...board.autoAssigned, ...batch],
    unassignedByHand: board.unassignedByHand.filter((n) => !batch.includes(n)),
  };
}

/**
 * LPT can still leave someone over shift when a different split would
 * fit everyone. Move — or swap — rooms from this batch until no one is over,
 * or no move helps. Only rooms in `batch` are touched.
 */
function removeAvoidableOvershift(board: Board, batch: string[]): Board {
  let next = board;
  for (let attempt = 0; attempt < batch.length; attempt++) {
    const { usedMin } = workload(next);
    const free = (id: string) => housekeeperById(id)!.capacityMin - usedMin[id];
    const crew = onShift(next).map((h) => h.id);
    const over = crew.filter((id) => free(id) < 0);
    if (over.length === 0) return next;

    const batchRoomsOf = (id: string) =>
      next.rooms.filter((r) => r.assignee === id && batch.includes(r.number)).sort((a, b) => minutes(b) - minutes(a));

    const fix = findMove() ?? findSwap();
    if (!fix) return next;
    next = fix;

    // Move one room from someone over shift to someone with room for it.
    function findMove() {
      for (const from of over)
        for (const room of batchRoomsOf(from)) {
          const to = crew.filter((id) => id !== from && free(id) >= minutes(room)).sort((a, b) => free(b) - free(a))[0];
          if (to) return setAssignee(next, room.number, to);
        }
      return undefined;
    }

    // Trade a bigger room for a smaller one, if that leaves both people within their shift.
    function findSwap() {
      for (const from of over)
        for (const big of batchRoomsOf(from))
          for (const to of crew.filter((id) => id !== from))
            for (const small of batchRoomsOf(to)) {
              const diff = minutes(big) - minutes(small);
              if (diff > 0 && free(from) + diff >= 0 && free(to) - diff >= 0)
                return setAssignee(setAssignee(next, big.number, to), small.number, from);
            }
      return undefined;
    }
  }
  return next;
}

/** Optimistic auto-assign, run on its own: every open room except ones the supervisor unassigned by hand. */
export const autoAssignOpenRooms = (board: Board) =>
  autoAssign(board, openRooms(board).filter((r) => !board.unassignedByHand.includes(r.number)));

/** The supervisor asked for it: auto-assign every open room, including ones they held back. */
export const autoAssignAllOpenRooms = (board: Board) => autoAssign(board, openRooms(board));

/** The supervisor's own choice. An auto-assigned room stays on the review list until "Looks good". */
export function assignRoomByHand(board: Board, roomNumber: string, housekeeperId: string): Board {
  const next = setAssignee(board, roomNumber, housekeeperId);
  return { ...next, unassignedByHand: without(next.unassignedByHand, roomNumber) };
}

/** The supervisor took a room off everyone on purpose, so auto-assign leaves it alone. */
export function unassignRoomByHand(board: Board, roomNumber: string): Board {
  const next = setAssignee(board, roomNumber, null);
  return {
    ...next,
    autoAssigned: without(next.autoAssigned, roomNumber),
    unassignedByHand: [...without(next.unassignedByHand, roomNumber), roomNumber],
  };
}

export const markAutoAssignedReviewed = (board: Board): Board => ({ ...board, autoAssigned: [] });
