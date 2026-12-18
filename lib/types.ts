/** The hotel's data model. Two main things: rooms and housekeepers. */

export type RoomType = "KING" | "QNQN" | "SUITE";

/** The app's status codes: Vacant/Occupied + Dirty/Clean/Ready, or Out Of Order. */
export type Status = "VD" | "OD" | "VC" | "OC" | "VR" | "OOO";

export type Housekeeper = {
  id: string;
  name: string;
  initials: string;
  color: string;
  shift: string; // "8A–2P"
  capacityMin: number; // cleaning minutes available in the shift
};

/** A room as the supervisor sees it today. Mirrors the app's room detail screen. */
export type Room = {
  number: string;
  floor: number;
  type: RoomType;
  status: Status;
  assignee: string | null;
  highPriority?: boolean;
  note?: string;
  lateCheckout?: string;
  dnd?: boolean;
  inProgress?: boolean;
};

/** Today's board: every room's state, who's off shift, and what's awaiting review. */
export type Board = {
  scenarioId: string;
  offShift: string[];
  rooms: Room[];
  /** Rooms the app assigned on its own that the supervisor hasn't reviewed yet. */
  autoAssigned: string[];
  /** Rooms the supervisor deliberately unassigned. Never auto-assigned; suggestions only. */
  unassignedByHand: string[];
};

/** done = cleaned today · todo = still to clean · auto = auto-assigned, awaiting review */
export type WorkKind = "done" | "todo" | "auto";
