import { HouseIcon } from "@phosphor-icons/react";
import { Link } from "@tanstack/react-router";

export function AppNav() {
  return (
    <nav>
      <Link
        to="/"
        className="group flex items-center gap-4 rounded-xl px-5 py-4 text-row text-ink no-underline hover:bg-raised/60 aria-[current=page]:bg-raised"
      >
        <HouseIcon
          weight="fill"
          className="size-6 shrink-0 text-ink-muted group-aria-[current=page]:text-ink"
          aria-hidden="true"
        />
        Panoramica
      </Link>
    </nav>
  );
}
