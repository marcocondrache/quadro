import {
  CaretRightIcon,
  HouseIcon,
  type Icon,
  LightningIcon,
  SlidersHorizontalIcon,
  ThermometerHotIcon,
} from "@phosphor-icons/react";
import { Link, type LinkProps } from "@tanstack/react-router";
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
      <NavRow to="/" icon={HouseIcon} title="Panoramica" activeOptions={{ exact: true }} />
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
  return <NavRow to="/comandi" icon={SlidersHorizontalIcon} title="Comandi" />;
}

function EnergyRow() {
  const kwh = useSolarToday();

  return (
    <NavRow
      to="/energia"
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
      to="/riscaldamento"
      icon={ThermometerHotIcon}
      title="Riscaldamento"
      detail={joinDetails(
        activity && statusLabels[activity],
        water === undefined ? undefined : `Acqua a ${Math.round(water)}°`,
      )}
    />
  );
}

interface NavRowProps extends Pick<LinkProps, "to" | "activeOptions"> {
  icon: Icon;
  title: string;
  detail?: string;
}

function NavRow({ icon: RowIcon, title, detail, ...link }: NavRowProps) {
  return (
    <li>
      <Row
        render={<Link {...link} />}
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
