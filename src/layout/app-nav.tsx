"use client";

import {
  AlarmIcon,
  BroomIcon,
  CaretRightIcon,
  CloudSunIcon,
  GearIcon,
  HouseIcon,
  type Icon,
  LightningIcon,
  PlayCircleIcon,
  SlidersHorizontalIcon,
  ThermometerHotIcon,
} from "@phosphor-icons/react";
import { Separator } from "@ui-sdk/react/separator";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { Row } from "@/components/row";
import { useRobotDetail } from "@/features/cleaning/robot";
import { controlsSettings } from "@/features/controls/controls-settings";
import { useSolarToday } from "@/features/energy/solar-today";
import { useHeatingDetail } from "@/features/heating/heating-detail";
import { useMediaDetail } from "@/features/media/media-status";
import { useSchedulesDetail } from "@/features/schedules/schedules-detail";
import { useWeatherDetail } from "@/features/weather/weather-hooks";
import { formatDecimal } from "@/lib/format";
import { useHassValue } from "@/lib/hass/hooks";
import { useWideScreen } from "@/lib/use-wide-screen";

/** The column beside every page on wide screens. */
export function SideNav() {
  // Hidden with CSS alone, its rows would still fetch and subscribe on phones.
  const wide = useWideScreen();
  if (!wide) {
    return null;
  }

  return (
    <PageNav>
      <NavRow href="/" exact icon={HouseIcon} title="Panoramica" />
      <PageRows />
    </PageNav>
  );
}

/** The rows under the overview on phones, which lead to the other pages. */
export function OverviewNav() {
  return (
    <PageNav>
      <PageRows />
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

/** First the pages you act from, then the ones you read, then the rare ones. */
function PageRows() {
  return (
    <>
      <ControlsRow />
      <MediaRow />
      <HeatingRow />
      <CleaningRow />
      <EnergyRow />
      <WeatherRow />
      <SchedulesRow />
      <li role="presentation">
        <Separator className="mx-5 my-2 w-auto md:mx-7" />
      </li>
      <NavRow href="/impostazioni" icon={GearIcon} title="Impostazioni" />
    </>
  );
}

const lightIds = controlsSettings.lights.map(({ entityId }) => entityId);

function ControlsRow() {
  // A number, so the row renders again only when a light goes on or off.
  const lightsOn = useHassValue(
    ({ states }) => lightIds.filter((entityId) => states[entityId]?.state === "on").length,
  );
  const detail =
    lightsOn === 0 ? undefined : lightsOn === 1 ? "1 luce accesa" : `${lightsOn} luci accese`;

  return <NavRow href="/comandi" icon={SlidersHorizontalIcon} title="Comandi" detail={detail} />;
}

function MediaRow() {
  return <NavRow href="/media" icon={PlayCircleIcon} title="Media" detail={useMediaDetail()} />;
}

function HeatingRow() {
  return (
    <NavRow
      href="/riscaldamento"
      icon={ThermometerHotIcon}
      title="Riscaldamento"
      detail={useHeatingDetail()}
    />
  );
}

function CleaningRow() {
  return <NavRow href="/pulizie" icon={BroomIcon} title="Pulizie" detail={useRobotDetail()} />;
}

/**
 * One `recorder/statistic_during_period` per solar meter, rather than the day's
 * history the overview's "Oggi" tile reads: this row is on every page.
 */
function EnergyRow() {
  const kwh = useSolarToday();

  return (
    <NavRow
      href="/energia"
      icon={LightningIcon}
      title="Energia"
      detail={kwh === undefined ? undefined : `${formatDecimal(kwh)} kWh generati oggi`}
    />
  );
}

function WeatherRow() {
  return <NavRow href="/meteo" icon={CloudSunIcon} title="Meteo" detail={useWeatherDetail()} />;
}

function SchedulesRow() {
  return (
    <NavRow href="/programmi" icon={AlarmIcon} title="Programmi" detail={useSchedulesDetail()} />
  );
}

interface NavRowProps {
  href: string;
  /** Current only on `href` itself, not on the pages under it. */
  exact?: boolean;
  icon: Icon;
  title: string;
  /** Left out when there is nothing worth saying. */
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
