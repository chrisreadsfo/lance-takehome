const SIZE = { xs: "size-6 text-micro", sm: "size-9 text-meta", md: "size-10 text-meta" };

/** Initials in a circle; tinted with the person's color when given. */
export function Avatar({ initials, color, size = "md" }: { initials: string; color?: string; size?: keyof typeof SIZE }) {
  return (
    <span
      className={`grid shrink-0 place-items-center rounded-full font-semibold ${SIZE[size]} ${color ? "text-white" : "bg-surface-2 text-ink"}`}
      style={color ? { background: color } : undefined}
    >
      {initials}
    </span>
  );
}
