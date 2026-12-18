import { Icon } from "./Icon";

/** Bottom-of-screen stack for toasts, just above the tab bar. */
export function ToastStack({ children }: { children: React.ReactNode }) {
  return <div className="pointer-events-none fixed inset-x-0 bottom-0 z-50 mb-16 flex flex-col items-center gap-2 px-4 pb-home-indicator">{children}</div>;
}

/** A dark toast: what happened, one line of context, and optional actions. */
export function Toast({ title, sub, icon, children }: { title: string; sub?: string; icon?: React.ReactNode; children?: React.ReactNode }) {
  return (
    <div role="status" className="pointer-events-auto flex w-full max-w-md animate-toast items-center gap-3 rounded-2xl bg-toast px-4 py-3 text-white shadow-xl">
      <span className="shrink-0 text-ok-bright">{icon ?? <Icon.Check />}</span>
      <div className="min-w-0 flex-1">
        <p className="text-label font-semibold">{title}</p>
        {sub && <p className="truncate text-meta text-white/70">{sub}</p>}
      </div>
      {children && <div className="flex shrink-0 gap-1.5">{children}</div>}
    </div>
  );
}

const TOAST_BUTTON = {
  primary: "bg-white text-toast active:bg-white/80",
  secondary: "bg-white/15 active:bg-white/25",
};

export function ToastButton({ children, onClick, primary }: { children: React.ReactNode; onClick: () => void; primary?: boolean }) {
  return (
    <button onClick={onClick} className={`rounded-full px-3.5 py-2 text-meta font-semibold ${TOAST_BUTTON[primary ? "primary" : "secondary"]}`}>
      {children}
    </button>
  );
}
