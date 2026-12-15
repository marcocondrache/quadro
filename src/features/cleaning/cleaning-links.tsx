import { ClockCounterClockwiseIcon, type Icon, WrenchIcon } from "@phosphor-icons/react";
import Link from "next/link";
import { Row, RowCaret } from "@/components/row";
import { pushTransition } from "@/layout/page-transition";
import { t } from "@/lib/i18n";
import { cleaningDetail, useCleanings } from "./cleanings";
import { useStationDetail } from "./station-detail";

/** The pages under "Cleaning", with the news of each. */
export function CleaningLinks() {
  const [latest] = useCleanings();

  return (
    <nav
      aria-label={t({ en: "More about the robot", it: "Altro sul robot" })}
      className="-mx-3 mt-4 space-y-1 md:mx-0"
    >
      <LinkRow
        href="/cleaning/station"
        icon={WrenchIcon}
        title={t({ en: "Station and parts", it: "Stazione e ricambi" })}
        detail={useStationDetail()}
      />
      <LinkRow
        href="/cleaning/history"
        icon={ClockCounterClockwiseIcon}
        title={t({ en: "Last cleanings", it: "Ultime pulizie" })}
        detail={latest && cleaningDetail(latest)}
      />
    </nav>
  );
}

interface LinkRowProps {
  href: string;
  icon: Icon;
  title: string;
  detail: string | undefined;
}

function LinkRow({ href, icon: RowIcon, title, detail }: LinkRowProps) {
  return (
    <Row
      render={<Link href={href} transitionTypes={pushTransition} />}
      icon={<RowIcon weight="fill" className="size-6 text-ink-muted" aria-hidden="true" />}
      title={title}
      detail={detail}
      trailing={<RowCaret />}
      className="min-h-16 w-full px-3 py-2 md:px-5"
    />
  );
}
