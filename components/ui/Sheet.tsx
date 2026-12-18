"use client";

import { useEffect, useId } from "react";
import { Icon } from "./Icon";

/** Open sheets, bottom to top. Only the top one responds to Escape. */
const openSheets: string[] = [];

/** Bottom sheet with a title, optional subtitle and close button. Sheets can stack. */
export function Sheet({ title, sub, onClose, children }: { title: string; sub?: React.ReactNode; onClose: () => void; children: React.ReactNode }) {
  const id = useId();

  useEffect(() => {
    openSheets.push(id);
    return () => {
      openSheets.splice(openSheets.indexOf(id), 1);
    };
  }, [id]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && openSheets.at(-1) === id) onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [id, onClose]);

  return (
    <div className="fixed inset-0 z-40 flex justify-center" role="dialog" aria-modal="true" aria-label={title}>
      <div className="absolute inset-0 animate-fade bg-black/40" onClick={onClose} />
      <div className="relative mt-auto max-h-[85dvh] w-full max-w-xl animate-sheet overflow-y-auto rounded-t-3xl bg-canvas pb-safe shadow-2xl">
        <div className="sticky top-0 z-10 bg-canvas px-4 pt-2 pb-3">
          <div className="mx-auto mb-3 h-1 w-9 rounded-full bg-line" />
          <div className="flex items-start gap-3">
            <div className="min-w-0 flex-1">
              <h2 className="text-lg font-bold">{title}</h2>
              {sub && <div className="mt-0.5 text-meta text-ink-muted">{sub}</div>}
            </div>
            <button onClick={onClose} aria-label="Close" className="grid size-9 place-items-center rounded-full bg-surface-2">
              <Icon.X />
            </button>
          </div>
        </div>
        <div className="px-4">{children}</div>
      </div>
    </div>
  );
}
