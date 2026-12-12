import {
  CaretRightIcon,
  HouseIcon,
  type Icon,
  LightningIcon,
  ThermometerHotIcon,
} from "@phosphor-icons/react";
import { Link, type LinkProps } from "@tanstack/react-router";
import { useSolarToday } from "@/lib/hass/energy-today";
import { useFloorWaterTemperature, useHeatPumpActivity } from "@/lib/hass/heating";
import { statusLabels } from "./heating-labels";

/** The column beside every page on wide screens. */
export function SideNav() {
  return (
    <nav className="relative">
      <NavRow to="/" icon={HouseIcon} title="Panoramica" activeOptions={{ exact: true }} />
      <EnergyRow />
      <HeatingRow />
    </nav>
  );
}

/** The rows under the overview on phones, which lead to the other pages. */
export function OverviewNav() {
  return (
    <nav className="relative">
      <EnergyRow />
      <HeatingRow />
    </nav>
  );
}

function EnergyRow() {
  const kwh = useSolarToday();

  return (
    <NavRow
      to="/energia"
      icon={LightningIcon}
      title="Energia"
      // The space holds the line until the value arrives.
      subtitle={kwh === undefined ? " " : `${kwh} kWh generati oggi`}
    />
  );
}

function HeatingRow() {
  const activity = useHeatPumpActivity();
  const water = useFloorWaterTemperature();
  const parts = [
    activity && statusLabels[activity],
    water !== undefined && `Acqua a ${Math.round(water)}°`,
  ];

  return (
    <NavRow
      to="/riscaldamento"
      icon={ThermometerHotIcon}
      title="Riscaldamento"
      subtitle={parts.filter(Boolean).join(" · ") || " "}
    />
  );
}

interface NavRowProps extends Pick<LinkProps, "to" | "activeOptions"> {
  icon: Icon;
  title: string;
  subtitle?: string;
}

function NavRow({ icon: RowIcon, title, subtitle, ...link }: NavRowProps) {
  return (
    <Link
      {...link}
      className="group flex items-center gap-4 rounded-xl px-5 py-4 text-row text-ink no-underline outline-ink-muted hover:bg-raised/60 focus-visible:outline-2 aria-[current=page]:bg-raised"
    >
      <RowIcon
        weight="fill"
        className="size-6 shrink-0 text-ink-muted group-aria-[current=page]:text-ink"
        aria-hidden="true"
      />
      <span className="min-w-0 flex-1">
        <span className="block">{title}</span>
        {subtitle !== undefined && (
          <span className="block text-detail text-ink/60">{subtitle}</span>
        )}
      </span>
      <CaretRightIcon className="size-5 shrink-0 text-control md:hidden" aria-hidden="true" />
    </Link>
  );
}
