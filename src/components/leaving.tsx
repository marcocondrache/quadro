import type { ReactNode } from "react";

/** How long a `Leaving` takes to go, for whoever then takes it off the page. */
export const leaveMilliseconds = 200;

interface LeavingProps {
  leaving: boolean;
  className?: string;
  children: ReactNode;
}

/** Fades its content and closes the gap under it while `leaving`, so what follows slides up instead of jumping. */
export function Leaving({ leaving, className = "", children }: LeavingProps) {
  return (
    <div
      inert={leaving}
      data-leaving={leaving || undefined}
      className={`grid grid-rows-[1fr] transition-[grid-template-rows,margin,opacity] ease-out data-leaving:opacity-0 motion-safe:data-leaving:grid-rows-[0fr] ${className}`}
      style={{ transitionDuration: `${leaveMilliseconds}ms` }}
    >
      {/* Wider than the content, so it doesn't clip the buttons that reach past its edge. */}
      <div className="-mx-3 min-h-0 overflow-hidden px-3">{children}</div>
    </div>
  );
}
