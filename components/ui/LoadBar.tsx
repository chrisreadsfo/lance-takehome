import type { WorkKind } from "@/lib/types";

export type Segment = { key: string; min: number; kind: WorkKind };

// green = cleaned (matches "✓ Done"), grey = still to clean, blue = auto-assigned, awaiting review
const SEGMENT_COLOR: Record<WorkKind, string> = { done: "bg-ok", todo: "bg-todo", auto: "bg-auto" };

/** Workload bar: one segment per room, sized by its cleaning minutes against shift capacity. */
export function LoadBar({ segments, capacity }: { segments: Segment[]; capacity: number }) {
  const total = segments.reduce((sum, s) => sum + s.min, 0);
  const scale = Math.max(capacity, total);
  return (
    <div className="flex h-1.75 w-full overflow-hidden rounded-full bg-track">
      {segments.map((s) => (
        <div
          key={s.key}
          className={`${SEGMENT_COLOR[s.kind]} h-full border-r-2 border-canvas transition-all duration-300 last:border-r-0`}
          style={{ width: `${(s.min / scale) * 100}%` }}
        />
      ))}
    </div>
  );
}
