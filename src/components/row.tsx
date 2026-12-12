import { Button, type ButtonProps } from "@ui-sdk/react/button";
import type { ReactNode } from "react";

interface RowProps extends Omit<ButtonProps, "children" | "className" | "title"> {
  icon?: ReactNode;
  title: string;
  /** While it is empty, its line stays reserved for the value to come. */
  detail?: string;
  /** Shown at the end of the row. */
  trailing: ReactNode;
  className?: string;
}

/** A row to press, or a link through `render`. */
export function Row({ icon, title, detail, trailing, className = "", ...button }: RowProps) {
  return (
    <Button
      {...button}
      className={`group h-auto justify-start gap-4 rounded-xl border-0 bg-transparent py-4 text-left text-row whitespace-normal no-underline -outline-offset-4 hover:bg-raised/60 ${className}`}
    >
      {icon}
      <span className="min-w-0 flex-1">
        <span className="block">{title}</span>
        {detail !== undefined && (
          <span className="block min-h-[1lh] text-detail text-ink/60">{detail}</span>
        )}
      </span>
      {trailing}
    </Button>
  );
}
