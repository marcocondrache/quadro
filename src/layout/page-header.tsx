import { CaretLeftIcon } from "@phosphor-icons/react";
import Link from "next/link";
import type { ReactNode } from "react";
import { IconButton } from "@/components/icon-button";
import { t } from "@/lib/i18n";
import { popTransition } from "./page-transition";
import { returnToOffset } from "./scroll-memory";

interface PageHeaderProps {
  title: string;
  /** A line under the title about the live state of the page. */
  status?: ReactNode;
  /** At most one icon button, on the right. */
  action?: ReactNode;
  /** Where the way back on phones leads. */
  back?: string;
}

/** The title of a page under the overview, with the way back on phones. */
export function PageHeader({ title, status, action, back = "/" }: PageHeaderProps) {
  return (
    <div>
      <div className="grid grid-cols-[2.75rem_1fr_2.75rem] items-center md:flex md:justify-between">
        <IconButton
          render={
            <Link
              href={back}
              transitionTypes={popTransition}
              scroll={false}
              onNavigate={returnToOffset}
            />
          }
          aria-label={t({ en: "Go back", it: "Torna indietro" })}
          className="-ml-2.5 md:hidden"
        >
          <CaretLeftIcon weight="bold" className="size-6" aria-hidden="true" />
        </IconButton>
        <h1 className="text-center text-row md:text-left md:text-headline">{title}</h1>
        <div className="flex justify-end">{action}</div>
      </div>
      {status !== undefined && (
        // The height holds the line until the values arrive.
        <p className="min-h-[1lh] text-center text-detail text-ink/70 md:text-left">{status}</p>
      )}
    </div>
  );
}
