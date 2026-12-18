import { useSyncExternalStore } from "react";
import { loadScenario } from "./hotel";
import type { Board } from "./types";

/**
 * The one piece of shared state: today's board. Lives in memory, mirrored to
 * localStorage so a refresh keeps your work. Swap this module for an API
 * client later without touching features.
 */
const KEY = "lance-board-v10";
export const DEFAULT_SCENARIO = "gaps";

let board: Board | null = null;
/** When the board was last saved, and whether that save succeeded. Drives the sync status. */
let saved: { at: number; ok: boolean } | null = null;
const listeners = new Set<() => void>();

/** A stored board we can trust; anything stale or corrupt falls back to the demo default. */
function isBoard(value: unknown): value is Board {
  const b = value as Board;
  return (
    !!b &&
    typeof b.scenarioId === "string" &&
    Array.isArray(b.rooms) &&
    b.rooms.length > 0 &&
    [b.offShift, b.autoAssigned, b.unassignedByHand].every(Array.isArray)
  );
}

function read(): Board {
  if (board) return board;
  try {
    const stored = JSON.parse(localStorage.getItem(KEY) ?? "null");
    if (isBoard(stored)) board = stored;
  } catch {}
  return (board ??= loadScenario(DEFAULT_SCENARIO));
}

export function setBoard(next: Board) {
  board = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
    saved = { at: Date.now(), ok: true };
  } catch {
    saved = { at: Date.now(), ok: false };
  }
  listeners.forEach((l) => l());
}

export const resetTo = (scenarioId: string) => setBoard(loadScenario(scenarioId));

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

/** null during server render; the board once in the browser. */
export const useBoard = () => useSyncExternalStore(subscribe, read, () => null);

/** Last save (null until the first change this session). */
export const useLastSave = () => useSyncExternalStore(subscribe, () => saved, () => null);

const subscribeOnline = (l: () => void) => {
  window.addEventListener("online", l);
  window.addEventListener("offline", l);
  return () => {
    window.removeEventListener("online", l);
    window.removeEventListener("offline", l);
  };
};

/** Whether the phone has a connection right now. */
export const useOnline = () => useSyncExternalStore(subscribeOnline, () => navigator.onLine, () => true);
