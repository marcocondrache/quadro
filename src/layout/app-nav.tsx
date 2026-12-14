"use client";

import {
  CaretRightIcon,
  HouseIcon,
  type Icon,
  LightningIcon,
  SlidersHorizontalIcon,
  ThermometerHotIcon,
} from "@phosphor-icons/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { Row } from "@/components/row";
import { useSolarToday } from "@/features/energy/solar-today";
import { useFloorWaterTemperature, useHeatPumpActivity } from "@/features/heating/heat-pump";
import { statusLabels } from "@/features/heating/heating-labels";
import { formatDecimal, joinDetails } from "@/lib/format";

/** The column beside every page on wide screens. */
export function SideNav() {
  return (
    <PageNav>
      <NavRow href="/" exact icon={HouseIcon} title="Panoramica" />
      <ControlsRow />
      <EnergyRow />
      <HeatingRow />
    </PageNav>
  );
}

/** The rows under the overview on phones, which lead to the other pages. */
export function OverviewNav() {
  return (
    <PageNav>
      <ControlsRow />
      <EnergyRow />
      <HeatingRow />
    </PageNav>
  );
}

function PageNav({ children }: { children: ReactNode }) {
  return (
    <nav aria-label="Pagine" className="relative">
      <ul className="space-y-2 md:space-y-2.5">{children}</ul>
    </nav>
  );
}

function ControlsRow() {
  return <NavRow href="/comandi" icon={SlidersHorizontalIcon} title="Comandi" />;
}

function EnergyRow() {
  const kwh = useSolarToday();

  return (
    <NavRow
      href="/energia"
      icon={LightningIcon}
      title="Energia"
      detail={kwh === undefined ? "" : `${formatDecimal(kwh)} kWh generati oggi`}
    />
  );
}

function HeatingRow() {
  const activity = useHeatPumpActivity();
  const water = useFloorWaterTemperature();

  return (
    <NavRow
      href="/riscaldamento"
      icon={ThermometerHotIcon}
      title="Riscaldamento"
      detail={joinDetails(
        activity && statusLabels[activity],
        water === undefined ? undefined : `Acqua a ${Math.round(water)}°`,
      )}
    />
  );
}

interface NavRowProps {
  href: string;
  /** Current only on `href` itself, not on the pages under it. */
  exact?: boolean;
  icon: Icon;
  title: string;
  detail?: string;
}

function NavRow({ href, exact = false, icon: RowIcon, title, detail }: NavRowProps) {
  const pathname = usePathname();
  const current = exact ? pathname === href : pathname.startsWith(href);

  return (
    <li>
      <Row
        render={<Link href={href} />}
        aria-current={current ? "page" : undefined}
        className="min-h-16 w-full px-5 py-2 md:px-7 aria-[current=page]:bg-raised"
        icon={
          <RowIcon
            weight="fill"
            className="size-6 text-ink-muted group-aria-[current=page]:text-ink"
            aria-hidden="true"
          />
        }
        title={title}
        detail={detail}
        trailing={<CaretRightIcon className="size-5 text-control md:hidden" aria-hidden="true" />}
      />
    </li>
  );
}
