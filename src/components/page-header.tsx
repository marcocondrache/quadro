import { CaretLeftIcon } from "@phosphor-icons/react";
import { Link } from "@tanstack/react-router";

/** The title of a page under the overview, with the way back on phones. */
export function PageHeader({ title }: { title: string }) {
  return (
    <div className="grid grid-cols-[2.75rem_1fr_2.75rem] items-center md:block">
      <Link
        to="/"
        aria-label="Torna alla panoramica"
        className="-ml-2.5 grid size-11 place-items-center rounded-lg text-ink outline-ink-muted hover:bg-raised focus-visible:outline-2 md:hidden"
      >
        <CaretLeftIcon weight="bold" className="size-6" aria-hidden="true" />
      </Link>
      <h1 className="text-center text-title md:text-left">{title}</h1>
    </div>
  );
}
