"use client";

const svg = { width: 22, height: 22, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };

const TABS = [
  {
    label: "Messaging",
    icon: (
      <svg {...svg}>
        <path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z" />
      </svg>
    ),
  },
  {
    label: "My work",
    icon: (
      <svg {...svg}>
        <path d="m4 6 1.5 1.5L8 5M4 12l1.5 1.5L8 11M4 18l1.5 1.5L8 17M12 6h8M12 12h8M12 18h8" />
      </svg>
    ),
  },
  {
    label: "More",
    icon: (
      <svg {...svg} fill="currentColor" stroke="none">
        <circle cx="5" cy="12" r="1.8" />
        <circle cx="12" cy="12" r="1.8" />
        <circle cx="19" cy="12" r="1.8" />
      </svg>
    ),
  },
] as const;

export type TabLabel = (typeof TABS)[number]["label"];

/** The existing app's bottom navigation. Housekeeping lives under "More". */
export function TabBar({ active, onSelect }: { active: TabLabel; onSelect: (tab: TabLabel) => void }) {
  return (
    <nav className="fixed inset-x-0 bottom-0 z-30 flex justify-center border-t border-line bg-canvas/95 pb-home-indicator backdrop-blur">
      <ul className="grid w-full max-w-xl grid-cols-3">
        {TABS.map((tab) => (
          <li key={tab.label}>
            <button
              onClick={() => onSelect(tab.label)}
              aria-current={tab.label === active ? "page" : undefined}
              className={`flex h-14 w-full flex-col items-center justify-center gap-0.5 text-micro font-semibold ${tab.label === active ? "text-ink" : "text-ink-subtle"}`}
            >
              {tab.icon}
              {tab.label}
            </button>
          </li>
        ))}
      </ul>
    </nav>
  );
}
