import { isDirty, minutes, roomFlags, statusLabel, typeLabel } from "@/lib/hotel";
import type { Room, WorkKind } from "@/lib/types";
import { Icon } from "./ui";

const NUMBER_STYLE: Record<WorkKind, string> = { done: "text-ink-subtle", todo: "text-ink", auto: "text-auto" };

/** Where a room stands, shown at the end of its row. */
function RoomStage({ room, kind }: { room: Room; kind: WorkKind }) {
  if (kind === "done")
    return (
      <span className="flex items-center gap-1 text-meta font-medium text-ok">
        <Icon.Check size={14} /> Done
      </span>
    );
  if (room.inProgress) return <span className="text-meta font-medium text-ink">In progress</span>;
  if (kind === "auto") return <span className="rounded-full bg-auto-wash px-2 py-0.5 text-micro font-semibold text-auto">Auto-assigned</span>;
  return null;
}

/** One room in a list: number, status code, type and time, anything notable, and where it stands. */
export function RoomRow({ room, kind, trailing, onClick }: { room: Room; kind: WorkKind; trailing?: React.ReactNode; onClick?: () => void }) {
  // The Priority badge covers "High priority"; everything else (VIP note, late checkout, DND) shows as a line.
  const notes = roomFlags(room).filter((f) => f !== "High priority");

  const content = (
    <>
      <span className={`w-11 shrink-0 text-base font-bold tabular-nums ${NUMBER_STYLE[kind]}`}>{room.number}</span>
      <span className="min-w-0 flex-1">
        <span className="flex items-center gap-1.5">
          <span
            title={statusLabel(room.status)}
            className={`shrink-0 rounded px-1 py-px text-micro font-bold ${isDirty(room) ? "bg-danger-wash text-danger" : "bg-ok-wash text-ok"}`}
          >
            {room.status}
          </span>
          <span className="truncate text-sm">
            {typeLabel(room.type)} · {minutes(room)} min
          </span>
          {room.highPriority && <span className="shrink-0 rounded bg-danger-wash px-1.5 py-px text-micro font-bold text-danger uppercase">Priority</span>}
        </span>
        {notes.length > 0 && (
          <span className={`block truncate text-meta ${room.highPriority ? "font-medium text-danger" : "text-ink-subtle"}`}>{notes.join(" · ")}</span>
        )}
      </span>
      <span className="shrink-0">{trailing ?? <RoomStage room={room} kind={kind} />}</span>
      {onClick && (
        <span className="-ml-1.5 shrink-0 text-ink-subtle" aria-hidden="true">
          <Icon.ChevronRight />
        </span>
      )}
    </>
  );

  const className = "flex min-h-11 w-full items-center gap-3 py-2 text-left";
  if (!onClick) return <div className={className}>{content}</div>;
  return (
    <button onClick={onClick} aria-label={`Room ${room.number}`} className={`${className} active:opacity-60`}>
      {content}
    </button>
  );
}
