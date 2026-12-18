// Generates the demo data in data/: the hotel (rooms, housekeepers, labor standards)
// and one file per scenario. Run with `npm run seed`. The JSON output is committed.
import { mkdirSync, writeFileSync } from "node:fs";

const OUT = new URL("../data/", import.meta.url);
mkdirSync(new URL("scenarios/", OUT), { recursive: true });

// Each floor has the same 10-room layout and the same morning pattern of dirty rooms.
const TYPES = ["KING", "QNQN", "KING", "QNQN", "KING", "QNQN", "KING", "KING", "QNQN", "SUITE"];
const PLAN = ["VD", "OD", "OD", "VD", "OD", "VR", "OD", "VD", "OD", "OD"];

const hotel = {
  property: "Round Table Inn",
  manager: { id: "lancelot", name: "Sir Lancelot", initials: "SL" },
  // Minutes per room, by type and service (from Lance's published labor standards).
  standards: {
    KING: { full: 29, refresh: 21 },
    QNQN: { full: 27, refresh: 17 },
    SUITE: { full: 41, refresh: 28 },
  },
  housekeepers: [
    { id: "gawain", name: "Gawain Orkney", initials: "GO", color: "#8a9dbb", shift: "8A–2P", capacityMin: 300 },
    { id: "elaine", name: "Elaine Astolat", initials: "EA", color: "#b49cbf", shift: "8A–2P", capacityMin: 300 },
    { id: "percival", name: "Percival Gales", initials: "PG", color: "#c9965f", shift: "8A–2P", capacityMin: 300 },
    { id: "lynette", name: "Lynette Lyonesse", initials: "LL", color: "#9fb58f", shift: "9A–12P", capacityMin: 180 },
  ],
  rooms: [],
};

// What a supervisor sees on a few rooms (mirrors the app's room detail screen).
const DETAILS = {
  108: { lateCheckout: "1 PM" },
  204: { highPriority: true, note: "VIP arriving 2 PM" },
  206: { dnd: true },
  209: { highPriority: true, note: "Early check-in requested for noon" },
  302: { note: "Guest asked for extra towels" },
  307: { highPriority: true, note: "VIP arriving 3 PM" },
  403: { note: "Dog in room · use the allergy-safe vacuum" },
};

const isDirty = (status) => status === "VD" || status === "OD";
const cleaned = (status) => (status === "VD" ? "VC" : "OC");

// The start of the day: every room's status, nobody assigned.
const morning = [];
for (let floor = 1; floor <= 4; floor++) {
  TYPES.forEach((type, i) => {
    const number = `${floor}${String(i + 1).padStart(2, "0")}`;
    hotel.rooms.push({ number, floor, type });
    const status = number === "406" ? "OOO" : PLAN[i];
    morning.push({ number, floor, status, assignee: null, ...DETAILS[number] });
  });
}

// How a supervisor would section the board: a floor each; Lynette and the overflow on 4.
function sectionOwner(room) {
  const byFloor = { 1: "gawain", 2: "elaine", 3: "percival" };
  if (byFloor[room.floor]) return byFloor[room.floor];
  const n = Number(room.number.slice(1));
  return n <= 5 ? "lynette" : { 7: "gawain", 8: "gawain", 9: "elaine", 10: "percival" }[n];
}
const sectioned = morning.map((r) => (isDirty(r.status) ? { ...r, assignee: sectionOwner(r) } : r));

// Mid-morning: each person has finished their first few rooms and is working on the next.
const roomsSeen = {};
const midMorning = sectioned.map((r) => {
  if (!r.assignee) return r;
  const k = (roomsSeen[r.assignee] = (roomsSeen[r.assignee] ?? 0) + 1);
  const doneCount = r.assignee === "lynette" ? 3 : 4;
  if (k <= doneCount) return { ...r, status: cleaned(r.status) };
  if (k === doneCount + 1) return { ...r, inProgress: true };
  return r;
});

// floor lives in hotel.json, so scenario rooms leave it out
const withoutFloor = (rooms) => rooms.map((room) => Object.fromEntries(Object.entries(room).filter(([key]) => key !== "floor")));

const scenarios = [
  {
    id: "planning",
    label: "Shift planning",
    blurb: "Start of day. Nothing is assigned yet.",
    clock: "7:30 AM",
    offShift: [],
    rooms: withoutFloor(morning),
  },
  {
    id: "gaps",
    label: "Mid-shift gaps",
    blurb: "Percival went home sick with rooms left, and 305 became a checkout.",
    clock: "11:20 AM",
    offShift: ["percival"],
    // Percival's unfinished rooms are still on him — the app has to notice he's gone.
    rooms: withoutFloor(
      midMorning.map((r) => {
        if (r.number === "305") return { ...r, status: "VD", assignee: null, inProgress: undefined };
        if (r.assignee === "percival" && isDirty(r.status)) return { ...r, inProgress: undefined };
        return r;
      }),
    ),
  },
  {
    id: "covered",
    label: "All assigned",
    blurb: "Every dirty room has a housekeeper.",
    clock: "11:20 AM",
    offShift: [],
    rooms: withoutFloor(midMorning),
  },
];

const write = (path, data) => writeFileSync(new URL(path, OUT), JSON.stringify(data, null, 2) + "\n");
write("hotel.json", hotel);
for (const s of scenarios) write(`scenarios/${s.id}.json`, s);
console.log(`Wrote data/hotel.json and ${scenarios.length} scenarios.`);
