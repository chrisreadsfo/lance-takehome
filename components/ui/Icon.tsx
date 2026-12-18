const svg = { width: 18, height: 18, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };

export const Icon = {
  X: () => (
    <svg {...svg} width={16} height={16}>
      <path d="M18 6 6 18M6 6l12 12" />
    </svg>
  ),
  Check: ({ size = 18 }: { size?: number }) => (
    <svg {...svg} width={size} height={size} strokeWidth={2.5}>
      <path d="M20 6 9 17l-5-5" />
    </svg>
  ),
  /** Lance-style "L" of stepped bars — marks what the app did on its own (instead of generic AI sparkles). */
  LanceMark: ({ size = 14 }: { size?: number }) => (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
      <rect x="1" y="1" width="3.5" height="14" rx="0.5" />
      <rect x="6" y="5" width="2.5" height="10" rx="0.5" />
      <rect x="10" y="9" width="2.5" height="6" rx="0.5" />
      <rect x="1" y="12.5" width="14" height="2.5" rx="0.5" />
    </svg>
  ),
  Chevron: ({ open = false }: { open?: boolean }) => (
    <svg {...svg} width={16} height={16} className={`transition-transform ${open ? "rotate-180" : ""}`}>
      <path d="m6 9 6 6 6-6" />
    </svg>
  ),
  ChevronRight: () => (
    <svg {...svg} width={16} height={16}>
      <path d="m9 6 6 6-6 6" />
    </svg>
  ),
  Alert: () => (
    <svg {...svg} strokeWidth={2.5}>
      <path d="M12 8v5M12 16.5v.01" />
    </svg>
  ),
};
