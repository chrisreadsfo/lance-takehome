"use client";

import { useLastSave, useOnline } from "@/lib/store";

/** One word, honest about what's real: this demo saves to the phone. The title says more. */
function syncState(online: boolean, lastSave: { at: number; ok: boolean } | null) {
  if (lastSave && !lastSave.ok) return { dot: "bg-danger", word: "Unsaved", detail: "Couldn’t save your last change" };
  if (!online) return { dot: "bg-warn", word: "Offline", detail: "Offline · changes are saved on this phone" };
  return { dot: "bg-ok", word: "Saved", detail: "Saved on this phone" };
}

/** Save/sync status for assignments. A real build would report the server round-trip here. */
export function SyncStatus() {
  const { dot, word, detail } = syncState(useOnline(), useLastSave());
  return (
    <span title={detail} aria-label={detail} className="flex items-center gap-1 text-xs font-medium text-ink-subtle" role="status">
      <span className={`size-1.5 rounded-full ${dot}`} />
      {word}
    </span>
  );
}
