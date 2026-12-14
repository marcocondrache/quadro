import { CaretRightIcon } from "@phosphor-icons/react";
import Link from "next/link";
import { type ReactNode, useId } from "react";
import { Card } from "./card";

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
          className="-mx-2 -my-1 flex items-center justify-between gap-2 rounded-md px-2 py-1 text-ink no-underline outline-none hover:bg-ink/5 focus-visible:outline-2 focus-visible:outline-ink-muted"
        >
          {title}
          <CaretRightIcon className="size-5 text-control" aria-hidden="true" />
        </Link>
      </h2>
      <div className="mt-3">{children}</div>
    </Card>
  );
}
