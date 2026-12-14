import { CaretLeftIcon } from "@phosphor-icons/react";
import Link from "next/link";
import { IconButton } from "@/components/icon-button";

/** The title of a page under the overview, with the way back on phones. */
export function PageHeader({ title }: { title: string }) {
  return (
    <div className="grid grid-cols-[2.75rem_1fr_2.75rem] items-center md:block">
      <IconButton
        render={<Link href="/" />}
        aria-label="Torna alla panoramica"
        className="-ml-2.5 md:hidden"
      >
        <CaretLeftIcon weight="bold" className="size-6" aria-hidden="true" />
      </IconButton>
      <h1 className="text-center text-row md:text-left md:text-title">{title}</h1>
    </div>
  );
}
