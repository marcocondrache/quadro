import { CaretRightIcon } from "@phosphor-icons/react";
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
      className={`group h-auto justify-start gap-4 rounded-xl border-0 bg-transparent text-left text-row whitespace-normal no-underline -outline-offset-4 transition-[background-color] duration-150 hover:bg-raised/60 active:scale-none active:bg-raised active:duration-0 ${className}`}
    >
      {icon}
      <RowText title={title} detail={detail} />
      {trailing}
    </Button>
  );
}

interface ReadingRowProps {
  icon?: ReactNode;
  title: ReactNode;
  detail?: string;
  /** The reading at the end of the row. */
  value?: ReactNode;
  /** Its padding, as the list it is in spaces its rows. */
  className?: string;
}

/** A row that only reads, laid out as a `Row`. */
export function ReadingRow({ icon, title, detail, value, className = "" }: ReadingRowProps) {
  return (
    <div className={`flex min-h-16 items-center gap-4 text-row ${className}`}>
      {icon}
      <RowText title={title} detail={detail} />
      {value !== undefined && <span className="tabular-nums">{value}</span>}
    </div>
  );
}

/** The caret at the end of a row that leads to another page. */
export function RowCaret({ className = "" }: { className?: string }) {
  return <CaretRightIcon className={`size-5 text-control ${className}`} aria-hidden="true" />;
}

function RowText({ title, detail }: { title: ReactNode; detail: string | undefined }) {
  return (
    <span className="min-w-0 flex-1">
      <span className="block">{title}</span>
      {detail !== undefined && (
        <span className="block min-h-[1lh] text-detail text-ink/60">{detail}</span>
      )}
    </span>
  );
}
