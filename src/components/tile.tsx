import Link from "next/link";
import { type ReactNode, useId } from "react";
import { Card } from "./card";
import { RowCaret } from "./row";

interface TileProps {
  title: string;
  /** The page the title and its caret lead to. */
  href: string;
  className?: string;
  children: ReactNode;
}

/** A raised summary of a page, for the overview on wide screens. */
export function Tile({ title, href, className = "", children }: TileProps) {
  const titleId = useId();

  return (
    <Card labelledBy={titleId} className={className}>
      <h2 id={titleId} className="text-subtitle">
        <Link
          href={href}
          className="-mx-2 -my-1 flex items-center justify-between gap-2 rounded-md px-2 py-1 text-ink no-underline outline-none transition-[background-color] duration-150 hover:bg-ink/5 focus-visible:outline-2 active:bg-ink/10 active:duration-0 focus-visible:outline-ink-muted"
        >
          {title}
          <RowCaret />
        </Link>
      </h2>
      <div className="mt-3">{children}</div>
    </Card>
  );
}
