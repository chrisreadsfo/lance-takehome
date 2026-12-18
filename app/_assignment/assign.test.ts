import { describe, expect, it } from "vitest";
import { isDirty, loadScenario, minutes } from "@/lib/hotel";
import type { Board } from "@/lib/types";
import { onShift, openRooms, workload } from "@/lib/workload";
import {
  assignRoomByHand,
  autoAssignAllOpenRooms,
  autoAssignOpenRooms,
  markAutoAssignedReviewed,
  rankHousekeepersFor,
  unassignRoomByHand,
} from "./assign";

const room = (board: Board, number: string) => board.rooms.find((r) => r.number === number)!;

const overShift = (board: Board) => {
  const { usedMin } = workload(board);
  return onShift(board).filter((h) => usedMin[h.id] > h.capacityMin);
};

describe("which rooms need a housekeeper", () => {
  it("counts rooms still on someone who went home", () => {
    const gaps = loadScenario("gaps"); // Percival went home with rooms left
    const stranded = gaps.rooms.filter((r) => r.assignee === "percival" && isDirty(r));
    expect(stranded.length).toBeGreaterThan(0);
    for (const r of stranded) expect(openRooms(gaps)).toContainEqual(r);
  });

  it("notices when someone goes home from a fully covered board", () => {
    const covered = loadScenario("covered");
    expect(openRooms(covered)).toEqual([]);
    expect(openRooms({ ...covered, offShift: ["percival"] }).length).toBeGreaterThan(0);
  });
});

describe("auto-assign", () => {
  it("gives every open room a housekeeper when someone is on shift", () => {
    const planning = loadScenario("planning");
    expect(openRooms(planning)).toHaveLength(36);

    const next = autoAssignOpenRooms(planning);
    expect(openRooms(next)).toEqual([]);
    expect(next.autoAssigned).toHaveLength(36);
  });

  it("reassigns the rooms of someone who went home", () => {
    const next = autoAssignOpenRooms(loadScenario("gaps"));
    expect(openRooms(next)).toEqual([]);
    expect(next.rooms.filter((r) => r.assignee === "percival" && isDirty(r))).toEqual([]);
  });

  it("never moves work that's already with someone on shift", () => {
    const gaps = loadScenario("gaps");
    const kept = gaps.rooms.filter((r) => r.assignee && !gaps.offShift.includes(r.assignee));

    const next = autoAssignOpenRooms(gaps);
    for (const r of kept) expect(room(next, r.number).assignee).toBe(r.assignee);
  });

  it("keeps everyone within their shift when a split exists that fits (start of day)", () => {
    expect(overShift(autoAssignOpenRooms(loadScenario("planning")))).toEqual([]);
  });

  it("keeps everyone within their shift when a split exists that fits (mid-shift)", () => {
    // 152 open minutes vs 178 free: greedy alone left Elaine 5m over; the repair pass must fix it.
    expect(overShift(autoAssignOpenRooms(loadScenario("gaps")))).toEqual([]);
  });

  it("balances the start-of-day board (everyone within 5 points of each other's share of shift)", () => {
    const next = autoAssignOpenRooms(loadScenario("planning"));
    const { usedMin } = workload(next);
    const shares = onShift(next).map((h) => usedMin[h.id] / h.capacityMin);
    expect(Math.max(...shares) - Math.min(...shares)).toBeLessThanOrEqual(0.05);
  });

  it("keeps people in sections (no one on more than two floors) at shift start", () => {
    const next = autoAssignOpenRooms(loadScenario("planning"));
    for (const h of onShift(next)) {
      const floors = new Set(next.rooms.filter((r) => r.assignee === h.id && isDirty(r)).map((r) => r.floor));
      expect(floors.size).toBeLessThanOrEqual(2);
    }
  });

  it("does nothing when no one is on shift", () => {
    const gaps = loadScenario("gaps");
    const nobody = { ...gaps, offShift: ["gawain", "elaine", "percival", "lynette"] };
    expect(autoAssignOpenRooms(nobody)).toBe(nobody);
  });

  it("does nothing when every room is covered", () => {
    const covered = loadScenario("covered");
    expect(autoAssignOpenRooms(covered)).toBe(covered);
  });
});

describe("manual changes", () => {
  it("skips a room the supervisor unassigned by hand, until they ask", () => {
    const held = unassignRoomByHand(autoAssignOpenRooms(loadScenario("gaps")), "410");

    expect(room(autoAssignOpenRooms(held), "410").assignee).toBeNull();
    expect(room(autoAssignAllOpenRooms(held), "410").assignee).not.toBeNull();
  });

  it("keeps a hand-changed room on the review list until 'Looks good'", () => {
    const changed = assignRoomByHand(autoAssignOpenRooms(loadScenario("gaps")), "410", "gawain");

    expect(room(changed, "410").assignee).toBe("gawain");
    expect(changed.autoAssigned).toContain("410");
    expect(markAutoAssignedReviewed(changed).autoAssigned).toEqual([]);
  });
});

describe("ranking", () => {
  it("puts people who have time ahead of people who'd go over shift", () => {
    const board = autoAssignOpenRooms(loadScenario("gaps"));
    const fits = rankHousekeepersFor(room(board, "305"), board).map((c) => c.fits);
    expect(fits).toEqual([...fits].sort((a, b) => Number(b) - Number(a)));
  });

  it("reports the time a room adds", () => {
    const board = autoAssignOpenRooms(loadScenario("gaps"));
    const r = room(board, "305");
    for (const c of rankHousekeepersFor(r, board)) expect(c.freeMin - c.freeAfterMin).toBe(minutes(r));
  });
});
