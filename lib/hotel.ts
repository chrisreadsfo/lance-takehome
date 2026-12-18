import hotelJson from "@/data/hotel.json";
import covered from "@/data/scenarios/covered.json";
import gaps from "@/data/scenarios/gaps.json";
import planning from "@/data/scenarios/planning.json";
import type { Board, Housekeeper, Room, RoomType, Status } from "./types";

// ---- Data ----------------------------------------------------------------

export const hotel = hotelJson as {
  property: string;
  manager: { id: string; name: string; initials: string };
  /** Minutes per room, by type and service (Lance's labor standards). */
  standards: Record<RoomType, { full: number; refresh: number }>;
  housekeepers: Housekeeper[];
  rooms: { number: string; floor: number; type: RoomType }[];
};

type Scenario = {
  id: string;
  label: string;
  blurb: string;
  clock: string;
  offShift: string[];
  rooms: (Omit<Room, "floor" | "type" | "status"> & { status: string })[];
};

export const scenarios = [planning, gaps, covered] as Scenario[];

/** A fresh board for one of the demo scenarios. */
export function loadScenario(id: string): Board {
  const scenario = scenarios.find((s) => s.id === id) ?? scenarios[0];
  const today = new Map(scenario.rooms.map((r) => [r.number, r]));
  return {
    scenarioId: scenario.id,
    offShift: scenario.offShift,
    autoAssigned: [],
    unassignedByHand: [],
    rooms: hotel.rooms.map((r) => {
      const state = today.get(r.number)!;
      return { ...r, ...state, status: state.status as Status };
    }),
  };
}

// ---- Rooms ---------------------------------------------------------------

export const isDirty = (r: Room) => r.status === "VD" || r.status === "OD";
/** Cleaned today: someone was assigned and it's no longer dirty. */
export const isDone = (r: Room) => !!r.assignee && !isDirty(r);
/** Vacant rooms get a full service (checkout); occupied rooms a refresh (stayover). */
export const service = (r: Room) => (r.status.startsWith("V") ? "full" : "refresh");
export const serviceLabel = (r: Room) => (service(r) === "full" ? "Full service" : "Refresh");
export const minutes = (r: Room) => hotel.standards[r.type][service(r)];

const TYPE_LABEL: Record<RoomType, string> = { KING: "King", QNQN: "Two queens", SUITE: "Suite" };
const BED_LABEL: Record<RoomType, string> = { KING: "1 king bed", QNQN: "2 queen beds", SUITE: "King bed + sofa bed" };
const STATUS_LABEL: Record<Status, string> = {
  VD: "Vacant dirty",
  OD: "Occupied dirty",
  VC: "Vacant clean",
  OC: "Occupied clean",
  VR: "Vacant ready",
  OOO: "Out of order",
};
export const typeLabel = (t: RoomType) => TYPE_LABEL[t];
export const bedLabel = (t: RoomType) => BED_LABEL[t];
export const statusLabel = (s: Status) => STATUS_LABEL[s];

export function cleaningStage(r: Room) {
  if (isDone(r)) return "Done";
  if (r.inProgress) return "In progress";
  return r.assignee ? "Not started" : "No housekeeper";
}

/** Short notes worth seeing at a glance: priority, late checkout, DND, guest note. */
export function roomFlags(r: Room) {
  const flags: string[] = [];
  if (r.highPriority) flags.push("High priority");
  if (r.lateCheckout) flags.push(`Late checkout ${r.lateCheckout}`);
  if (r.dnd) flags.push("Do not disturb");
  if (r.note) flags.push(r.note);
  return flags;
}

export function groupByFloor<T extends { room: Room }>(items: T[]) {
  const floors = new Map<number, T[]>();
  for (const item of items) floors.set(item.room.floor, [...(floors.get(item.room.floor) ?? []), item]);
  return [...floors.entries()].sort(([a], [b]) => a - b);
}

/** Today's rooms that need (or needed) a clean, split into departures and stayovers. */
export function todayCounts(board: Board) {
  const today = board.rooms.filter((r) => isDirty(r) || isDone(r));
  const departures = today.filter((r) => service(r) === "full").length;
  return { total: today.length, departures, stayovers: today.length - departures };
}

// ---- People --------------------------------------------------------------

export const housekeeperById = (id: string) => hotel.housekeepers.find((h) => h.id === id);
export const firstName = (id: string) => housekeeperById(id)?.name.split(" ")[0] ?? id;
