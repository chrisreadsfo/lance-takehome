"use client";

import { Sheet } from "@/components/ui";
import { scenarios } from "@/lib/hotel";

/** Demo-only (opened from the SL avatar): switch between seeded scenarios or reset the current one. */
export function ScenarioSheet({ current, onChoose, onClose }: { current: string; onChoose: (id: string) => void; onClose: () => void }) {
  const active = scenarios.find((s) => s.id === current);
  return (
    <Sheet title="Demo scenarios" sub="Load a starting point. Your changes are saved until you reset." onClose={onClose}>
      <ul className="space-y-2">
        {scenarios.map((s) => (
          <li key={s.id}>
            <button
              onClick={() => onChoose(s.id)}
              className={`w-full rounded-xl border p-3.5 text-left active:bg-surface-2 ${s.id === current ? "border-ink" : "border-line"}`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-base font-semibold">{s.label}</span>
                <span className="text-meta text-ink-subtle">{s.clock}</span>
              </div>
              <p className="mt-0.5 text-meta text-ink-muted">{s.blurb}</p>
            </button>
          </li>
        ))}
      </ul>
      {active && (
        <button onClick={() => onChoose(active.id)} className="mt-3 mb-1 h-12 w-full rounded-full border border-line text-label font-semibold active:bg-surface-2">
          Reset “{active.label}”
        </button>
      )}
    </Sheet>
  );
}
