import type { ReactNode } from "react";

interface WeatherSectionProps {
  title: string;
  /** Starts 16 px under the title, counting the padding of its first row. */
  children: ReactNode;
  className?: string;
}

/** A part of the weather page under the report, set apart by a line as on the energy page. */
export function WeatherSection({ title, children, className = "" }: WeatherSectionProps) {
  return (
    <section className={`mt-12 border-t border-line pt-8 md:max-w-4xl ${className}`}>
      <h2 className="text-title">{title}</h2>
      {children}
    </section>
  );
}
