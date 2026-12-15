import Link from "next/link";
import { type ReactNode, useId } from "react";
import { Card } from "./card";
import { RowCaret } from "./row";

interface TileProps {
  title: string;
  /** The page the whole tile leads to. */
  href: string;
  className?: string;
  children: ReactNode;
}

/** A raised summary of a page, for the overview on wide screens. */
export function Tile({ title, href, className = "", children }: TileProps) {
  const titleId = useId();

  return (
    <Card labelledBy={titleId} className={`relative ${className}`}>
      <h2 id={titleId} className="text-subtitle">
        {/* The link covers the tile, yet only the title names it. */}
        <Link
          href={href}
          className="flex items-center justify-between gap-2 text-ink no-underline outline-none after:absolute after:inset-0 after:rounded-md after:transition-[background-color] after:duration-150 hover:after:bg-ink/5 focus-visible:after:outline-2 focus-visible:after:-outline-offset-2 focus-visible:after:outline-ink-muted active:after:bg-ink/10 active:after:duration-0"
        >
          {title}
          <RowCaret />
        </Link>
      </h2>
      <div className="mt-3">{children}</div>
    </Card>
  );
}
