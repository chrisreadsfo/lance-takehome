"use client";

import { useState } from "react";
import { Icon } from "@/components/ui";
import { bedLabel, cleaningStage, firstName, minutes, roomFlags, serviceLabel, statusLabel, typeLabel } from "@/lib/hotel";
import type { Room } from "@/lib/types";

/**
 * Room facts — the same fields as the app's room detail screen.
 * Compact by default (one summary line + flags); tap to expand to the full grid.
 */
export function RoomDetails({ room, defaultExpanded = false }: { room: Room; defaultExpanded?: boolean }) {
  const [expanded, setExpanded] = useState(defaultExpanded);
  const flags = roomFlags(room);

  const facts: [string, string][] = [
    ["Room", `${typeLabel(room.type)} · ${bedLabel(room.type)}`],
    ["Clean", `${serviceLabel(room)} · ${minutes(room)} min`],
    ["Status", `${statusLabel(room.status)} (${room.status})`],
    ["Cleaning", room.assignee ? `${cleaningStage(room)} · ${firstName(room.assignee)}` : cleaningStage(room)],
    ["Floor", String(room.floor)],
    ["Priority", room.highPriority ? "High" : "Standard"],
  ];
  if (room.lateCheckout) facts.push(["Checkout", `Late · ${room.lateCheckout}`]);
  if (room.dnd) facts.push(["Guest", "Do not disturb"]);

  return (
    <div className="rounded-xl bg-surface-2">
      <button onClick={() => setExpanded(!expanded)} aria-expanded={expanded} className="flex w-full items-center gap-3 p-3.5 text-left">
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-semibold">
            {typeLabel(room.type)} · {minutes(room)} min
          </span>
          <span className={`block truncate text-meta ${room.highPriority ? "text-danger" : "text-ink-muted"}`}>
            {[statusLabel(room.status), ...flags.filter((f) => f !== room.note)].join(" · ")}
          </span>
        </span>
        <span className="flex shrink-0 items-center gap-0.5 text-meta font-medium text-ink-muted">
          {expanded ? "Less" : "Details"}
          <Icon.Chevron open={expanded} />
        </span>
      </button>

      {expanded && (
        <dl className="grid grid-cols-2 gap-x-4 gap-y-2.5 border-t border-line px-3.5 py-3">
          {facts.map(([label, value]) => (
            <div key={label} className="min-w-0">
              <dt className="text-micro font-semibold tracking-wide text-ink-subtle uppercase">{label}</dt>
              <dd className={`text-sm font-medium ${label === "Priority" && room.highPriority ? "text-danger" : ""}`}>{value}</dd>
            </div>
          ))}
        </dl>
      )}

      {room.note && (
        <div className="flex gap-2.5 border-t border-line px-3.5 py-2.5 text-sm">
          <span className="shrink-0 pt-0.5 text-micro font-semibold tracking-wide text-ink-subtle uppercase">Note</span>
          <span>{room.note}</span>
        </div>
      )}
    </div>
  );
}
