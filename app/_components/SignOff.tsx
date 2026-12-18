"use client";

import { useState } from "react";
import { Icon } from "@/components/ui";

/** A warm hello for the manager, by time of day. */
export function greeting(name: string, now = new Date()) {
  const h = now.getHours();
  const part = h < 12 ? "morning" : h < 17 ? "afternoon" : "evening";
  return `Good ${part}, ${name}`;
}

/** Sign-off stuck to the bottom of the page, above the tab bar: a short hello (picked at random) and the Lance mark. */
export function SignOff({ greeting }: { greeting: string }) {
  const [line] = useState(() => {
    const options = [
      `${greeting}.`,
      "Questing, Sir Lancelot?",
      "At your service, Sir Lancelot.",
      "Well met, Sir Lancelot.",
      "The table is set, Sir Lancelot.",
      "Onward, Sir Lancelot.",
    ];
    return options[Math.floor(Math.random() * options.length)];
  });
  return (
    <footer className="mt-auto px-4 pt-6 pb-3 text-center">
      <p className="text-sm font-medium text-ink-muted">{line}</p>
      <p className="mt-3 inline-flex items-center gap-1.5 text-xs font-bold tracking-widest text-ink-subtle uppercase">
        <Icon.LanceMark size={12} /> Lance
      </p>
    </footer>
  );
}
