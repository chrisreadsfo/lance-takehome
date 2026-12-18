"use client";

import { useEffect, useState } from "react";
import { TabBar } from "@/components/TabBar";
import { Avatar, Icon, Toast, ToastButton, ToastStack } from "@/components/ui";
import { HousekeeperList } from "@/app/_components/HousekeeperList";
import { ScenarioSheet } from "@/app/_components/ScenarioSheet";
import { greeting, SignOff } from "@/app/_components/SignOff";
import {
  assignRoomByHand,
  autoAssignAllOpenRooms,
  autoAssignOpenRooms,
  markAutoAssignedReviewed,
  unassignRoomByHand,
} from "@/app/_assignment/assign";
import { AutoAssignedSheet } from "@/app/_components/AutoAssignedSheet";
import { RoomSheet } from "@/app/_components/RoomSheet";
import { StatusCard } from "@/app/_components/StatusCard";
import { plural } from "@/lib/format";
import { firstName, hotel, todayCounts } from "@/lib/hotel";
import type { Board } from "@/lib/types";
import { openRooms } from "@/lib/workload";
import { resetTo, setBoard, useBoard } from "@/lib/store";

type Notice = { id: number; title: string; sub?: string; undoTo?: Board };

/**
 * Which sheet is open. A room opened from the review list sits on top of it
 * (`review.room`), so the list keeps its scroll position underneath.
 */
type OpenSheet = { kind: "review"; room?: string } | { kind: "room"; room: string } | { kind: "demo" } | null;

/** Supervisor home: does every room have a housekeeper, and is the crew's time OK? */
export default function HousekeepingPage() {
  const board = useBoard();
  const [sheet, setSheet] = useState<OpenSheet>(null);
  const [notice, setNotice] = useState<Notice | null>(null);
  // The auto-assign toast is dismissed for this exact set of rooms; a new auto-assign brings it back.
  const [dismissedAutoAssign, setDismissedAutoAssign] = useState<string | null>(null);

  // Optimistic auto-assign: the moment a room has no housekeeper, give it one
  // (except rooms the supervisor unassigned on purpose).
  useEffect(() => {
    if (!board) return;
    const next = autoAssignOpenRooms(board);
    if (next !== board) setBoard(next);
  }, [board]);

  useEffect(() => {
    if (!notice) return;
    const t = setTimeout(() => setNotice(null), 5000);
    return () => clearTimeout(t);
  }, [notice]);

  // The auto-assign toast marks the moment it happened, then gets out of the way;
  // the "Auto-assigned N rooms · Review" line in mission control stays until reviewed.
  const autoAssignedKey = board?.autoAssigned.join(",") ?? "";
  useEffect(() => {
    if (!autoAssignedKey || autoAssignedKey === dismissedAutoAssign) return;
    const t = setTimeout(() => setDismissedAutoAssign(autoAssignedKey), 8000);
    return () => clearTimeout(t);
  }, [autoAssignedKey, dismissedAutoAssign]);

  if (!board) return <main className="min-h-dvh bg-canvas" />;

  const { departures, stayovers } = todayCounts(board);
  const showAutoAssignToast = board.autoAssigned.length > 0 && dismissedAutoAssign !== autoAssignedKey && !sheet;

  const openRoom = (room: string) => setSheet({ kind: "room", room });
  const review = () => setSheet({ kind: "review" });
  const closeReview = () => {
    setDismissedAutoAssign(autoAssignedKey); // the toast goes; the line in mission control stays
    setSheet(null);
  };

  function updateWithUndo(next: Board, title: string, sub?: string) {
    setSheet(sheet?.kind === "review" ? { kind: "review" } : null); // changes made while reviewing return to the list
    setNotice({ id: Date.now(), title, sub, undoTo: board! });
    setBoard(next);
  }

  const assign = (room: string, housekeeper: string) =>
    updateWithUndo(assignRoomByHand(board, room, housekeeper), `${room} is with ${firstName(housekeeper)}`);

  const unassign = (room: string) => updateWithUndo(unassignRoomByHand(board, room), `${room} is unassigned`, "It won’t be auto-assigned.");

  function autoAssignAll() {
    const n = openRooms(board!).length;
    const next = autoAssignAllOpenRooms(board!);
    setDismissedAutoAssign(next.autoAssigned.join(",")); // they pressed it; the Undo toast is enough
    updateWithUndo(next, `Assigned ${plural(n, "room")}`);
  }

  function looksGood() {
    setSheet(null);
    setBoard(markAutoAssignedReviewed(board!));
  }

  function chooseScenario(id: string) {
    resetTo(id);
    setNotice(null);
    setDismissedAutoAssign(null);
    setSheet(null);
  }

  // Who got the auto-assigned rooms, for the toast: "Elaine 3 · Lynette 2 · Gawain 1".
  const autoAssignedTo = Object.entries(
    board.rooms
      .filter((r) => board.autoAssigned.includes(r.number))
      .reduce<Record<string, number>>((acc, r) => ({ ...acc, [r.assignee!]: (acc[r.assignee!] ?? 0) + 1 }), {}),
  )
    .sort((a, b) => b[1] - a[1])
    .map(([id, n]) => `${firstName(id)} ${n}`)
    .join(" · ");

  const roomInSheet = sheet?.kind === "room" ? sheet.room : sheet?.kind === "review" ? sheet.room : undefined;

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-xl flex-col bg-canvas">
      <header className="px-4 pt-safe">
        <div className="flex items-center justify-between gap-3">
          <h1 className="text-2xl leading-tight font-bold">Housekeeping</h1>
          {/* Stands in for the profile menu: opens the demo scenarios. */}
          <button onClick={() => setSheet({ kind: "demo" })} aria-label="Demo scenarios" className="rounded-full active:opacity-70">
            <Avatar initials={hotel.manager.initials} size="sm" />
          </button>
        </div>
        <p className="text-meta text-ink-subtle">
          {hotel.property} · {departures} departures · {stayovers} stayovers
        </p>
      </header>

      <div className="mt-4 px-4">
        <StatusCard board={board} onAssign={assign} onAutoAssign={autoAssignAll} onOpenRoom={openRoom} onReviewAutoAssigned={review} />
      </div>

      <HousekeeperList board={board} onOpenRoom={openRoom} />

      <SignOff greeting={greeting(hotel.manager.name)} />
      {/* Exactly the tab bar's height, so the page ends right above it. */}
      <div className="shrink-0 pb-home-indicator" aria-hidden="true">
        <div className="h-14" />
      </div>

      <TabBar
        active="More"
        onSelect={(tab) => tab !== "More" && setNotice({ id: Date.now(), title: `${tab} isn’t part of this demo` })}
      />

      {sheet?.kind === "review" && <AutoAssignedSheet board={board} onOpenRoom={(room) => setSheet({ kind: "review", room })} onLooksGood={looksGood} onClose={closeReview} />}

      {roomInSheet && (
        <RoomSheet
          roomNumber={roomInSheet}
          board={board}
          onAssign={assign}
          onUnassign={unassign}
          onClose={() => setSheet(sheet?.kind === "review" ? { kind: "review" } : null)}
        />
      )}

      {sheet?.kind === "demo" && <ScenarioSheet current={board.scenarioId} onChoose={chooseScenario} onClose={() => setSheet(null)} />}

      <ToastStack>
        {notice && (
          <Toast key={notice.id} title={notice.title} sub={notice.sub}>
            {notice.undoTo && (
              <ToastButton
                onClick={() => {
                  setBoard(notice.undoTo!);
                  setNotice(null);
                }}
              >
                Undo
              </ToastButton>
            )}
          </Toast>
        )}
        {/* Marks a fresh auto-assign; fades after a few seconds (mission control keeps the line). */}
        {showAutoAssignToast && (
          <Toast
            title={`Auto-assigned ${plural(board.autoAssigned.length, "room")}`}
            sub={autoAssignedTo}
            icon={
              <span className="text-auto">
                <Icon.LanceMark size={16} />
              </span>
            }
          >
            <ToastButton onClick={review}>Review</ToastButton>
            <ToastButton onClick={looksGood} primary>
              OK
            </ToastButton>
          </Toast>
        )}
      </ToastStack>
    </main>
  );
}
