import { ClockCounterClockwiseIcon } from "@phosphor-icons/react";
import Link from "next/link";
import { IconButton } from "@/components/icon-button";

export function HistoryLink() {
  return (
    <IconButton render={<Link href="/comandi/storico" />} aria-label="Storico" className="-mr-2.5">
      <ClockCounterClockwiseIcon weight="bold" className="size-6" aria-hidden="true" />
    </IconButton>
  );
}
