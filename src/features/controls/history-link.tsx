import { ClockCounterClockwiseIcon } from "@phosphor-icons/react";
import Link from "next/link";
import { IconButton } from "@/components/icon-button";
import { t } from "@/lib/i18n";
import { pushTransition } from "@/layout/page-transition";

export function HistoryLink() {
  return (
    <IconButton
      render={<Link href="/controls/history" transitionTypes={pushTransition} />}
      aria-label={t({ en: "History", it: "Storico" })}
      className="-mr-2.5"
    >
      <ClockCounterClockwiseIcon weight="bold" className="size-6" aria-hidden="true" />
    </IconButton>
  );
}
