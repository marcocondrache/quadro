import { Button, type ButtonProps } from "@ui-sdk/react/button";
import type { ReactNode } from "react";

interface CardProps {
  /** Names the card for screen readers when it has no heading of its own. */
  label?: string;
  /** The id of the card's own heading, which then names it. */
  labelledBy?: string;
  /** `CardActions` at the bottom edge. */
  actions?: ReactNode;
  className?: string;
  children: ReactNode;
}

/**
 * A raised surface, like the charging card of the Tesla app. On phones it reaches past
 * the content by its own padding, so its text lines up with the text around it.
 */
export function Card({ label, labelledBy, actions, className = "", children }: CardProps) {
  return (
    <section
      aria-label={label}
      aria-labelledby={labelledBy}
      className={`-mx-3 overflow-hidden rounded-md bg-raised md:mx-0 ${className}`}
    >
      <div className="px-3 py-4 md:px-5">{children}</div>
      {actions}
    </section>
  );
}

/** Text buttons that split the bottom edge of a card between them. */
export function CardActions({ children }: { children: ReactNode }) {
  return (
    <div className="grid auto-cols-fr grid-flow-col divide-x divide-canvas border-t border-canvas">
      {children}
    </div>
  );
}

interface CardActionProps extends Omit<ButtonProps, "className"> {
  className?: string;
}

export function CardAction({ className = "", ...button }: CardActionProps) {
  return (
    <Button
      {...button}
      className={`h-14 rounded-none border-0 bg-transparent text-detail text-ink-muted -outline-offset-2 transition-[background-color] duration-150 hover:bg-ink/5 hover:text-ink active:scale-none active:bg-ink/10 active:duration-0 ${className}`}
    />
  );
}
