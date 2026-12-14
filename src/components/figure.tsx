import type { ReactNode } from "react";

interface FigureProps {
  label: ReactNode;
  value: string;
  unit?: string;
  /** Keeps it the same size on wide screens, as in a tile. */
  compact?: boolean;
}

/** A large reading under its label, for a list of `<dl>`. */
export function Figure({ label, value, unit, compact = false }: FigureProps) {
  return (
    <div className="min-w-0">
      <dt className="flex items-center gap-2 text-detail whitespace-nowrap text-ink-muted">
        {label}
      </dt>
      <dd
        className={`mt-1 text-[2rem]/10 font-medium tracking-tight whitespace-nowrap tabular-nums ${compact ? "" : "md:text-5xl"}`}
      >
        {value}
        {unit && (
          <span
            className={`ml-1.5 text-detail text-ink-muted ${compact ? "" : "md:ml-2 md:text-row"}`}
          >
            {unit}
          </span>
        )}
      </dd>
    </div>
  );
}
