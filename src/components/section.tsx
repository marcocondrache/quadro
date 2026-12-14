import { type ReactNode, useId } from "react";

interface SectionProps {
  title: string;
  /** A line under the title, as the period it covers. */
  detail?: ReactNode;
  /** Sets it apart from what comes before with a line, as the parts under a report. */
  divided?: boolean;
  className?: string;
  children: ReactNode;
}

/** A part of a page under its own title. */
export function Section({
  title,
  detail,
  divided = false,
  className = "",
  children,
}: SectionProps) {
  const titleId = useId();

  return (
    <section
      aria-labelledby={titleId}
      className={`${divided ? "mt-12 border-t border-line pt-8" : ""} ${className}`}
    >
      <h2 id={titleId} className="text-title">
        {title}
      </h2>
      {detail && <p className="text-detail text-ink-muted">{detail}</p>}
      {children}
    </section>
  );
}
