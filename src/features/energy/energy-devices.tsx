import type { ReactNode } from "react";
import { formatDay, formatDecimal } from "@/lib/format";
import { useHassValue } from "@/lib/hass/hooks";
import { t } from "@/lib/i18n";
import { formatShare } from "./energy-format";
import type { DeviceUsage } from "./energy-history";
import { parentOf, useEnergyPreferences, type EnergyDevice } from "./energy-preferences";

/** Below this a device reads as 0.0 kWh, and a house fully measured leaves no untracked rest. */
const smallest = 0.05;

interface DeviceRow {
  statistic: string;
  name: string | null | undefined;
  kwh: number | undefined;
  /** The devices it counts too, as the sockets of a circuit. */
  children: DeviceRow[];
}

interface EnergyDevicesProps {
  /** Undefined while it loads. */
  usage: DeviceUsage | undefined;
  /** When the period starts, to tell when the devices were measured for less of it. */
  periodStart: number | undefined;
  /** The name of the period, as "Last 7 days". */
  period: string;
}

/**
 * Where the energy of the house went over the period, whatever the chart shows: the
 * circuits and devices of the Energy dashboard, the most used first, each with what
 * it counts too, and what none of them measured.
 */
export function EnergyDevices({ usage, periodStart, period }: EnergyDevicesProps) {
  const devices = useEnergyPreferences()?.device_consumption;
  if (!devices?.length) {
    return null;
  }

  const rows = deviceRows(devices, usage);
  const measured = rows.reduce((sum, { kwh }) => sum + (kwh ?? 0), 0);
  const untracked = usage?.since === undefined ? undefined : usage.home - measured;
  const shareOf = (kwh: number | undefined) =>
    usage && kwh !== undefined && usage.home > 0 ? kwh / usage.home : undefined;
  const since = usage?.since;
  const measuredSince =
    since !== undefined && periodStart !== undefined && since > periodStart ? since : undefined;

  return (
    <section aria-labelledby="energy-devices" className="mt-12 border-t border-line pt-8">
      <h2 id="energy-devices" className="text-title">
        {t({ en: "Consumption", it: "Consumi" })}
      </h2>
      <p className="text-detail text-ink-muted">
        {measuredSince === undefined
          ? period
          : t({ en: `Since ${formatDay(measuredSince)}`, it: `Dal ${formatDay(measuredSince)}` })}
      </p>
      {/* Side by side, the circuits run down one column and then the other. */}
      <ul className="mt-4 gap-x-8 @xl:columns-2 [&>li]:mb-5 [&>li]:break-inside-avoid">
        {rows.map((row) => (
          <OutermostDevice key={row.statistic} row={row} share={shareOf(row.kwh)} />
        ))}
        {untracked !== undefined && untracked >= smallest && (
          <li>
            <Usage
              name={t({ en: "Untracked", it: "Non misurata" })}
              kwh={untracked}
              share={shareOf(untracked)}
              muted
            />
          </li>
        )}
      </ul>
    </section>
  );
}

/** The devices no other one counts, the most used first, each with the ones it counts. */
function deviceRows(devices: EnergyDevice[], usage: DeviceUsage | undefined): DeviceRow[] {
  const rowsUnder = (parent: string | undefined): DeviceRow[] =>
    devices
      .filter((device) => parentOf(device, devices) === parent)
      .map(({ stat_consumption: statistic, name }) => ({
        statistic,
        name,
        kwh: usage?.since === undefined ? undefined : (usage.used[statistic] ?? 0),
        children: rowsUnder(statistic),
      }))
      .sort((a, b) => (b.kwh ?? 0) - (a.kwh ?? 0));
  return rowsUnder(undefined);
}

function OutermostDevice({ row, share }: { row: DeviceRow; share: number | undefined }) {
  return (
    <li>
      <Usage name={<DeviceName row={row} />} kwh={row.kwh} share={share} />
      {row.children.length > 0 && <Children rows={row.children} />}
    </li>
  );
}

/** Indented under the device that counts them too, without a bar: their share is part of its. */
function Children({ rows }: { rows: DeviceRow[] }) {
  return (
    <ul className="mt-3 flex flex-col gap-2 border-l border-line pl-3">
      {rows.map((row) => (
        <li key={row.statistic}>
          <div className="flex items-baseline justify-between gap-4 text-detail">
            <span className="min-w-0 truncate text-ink-muted">
              <DeviceName row={row} />
            </span>
            <span className="whitespace-nowrap tabular-nums">{formatKwh(row.kwh)}</span>
          </div>
          {row.children.length > 0 && <Children rows={row.children} />}
        </li>
      ))}
    </ul>
  );
}

interface UsageProps {
  name: ReactNode;
  kwh: number | undefined;
  share: number | undefined;
  /** For what no device measured. */
  muted?: boolean;
}

function Usage({ name, kwh, share, muted = false }: UsageProps) {
  return (
    <>
      <div className="flex items-baseline justify-between gap-4">
        <span className={`min-w-0 truncate ${muted ? "text-ink-muted" : ""}`}>{name}</span>
        <span className="whitespace-nowrap tabular-nums">
          {formatKwh(kwh)}
          {share !== undefined && (
            <span className="ml-2 text-detail text-ink-muted">{formatShare(share)}</span>
          )}
        </span>
      </div>
      <div className="mt-2 h-1 overflow-hidden rounded-full bg-line" aria-hidden="true">
        <div
          className={`h-full rounded-full ${muted ? "bg-ink-muted" : "bg-accent"}`}
          style={{ width: `${Math.min(share ?? 0, 1) * 100}%` }}
        />
      </div>
    </>
  );
}

/** The name given in the Energy dashboard, or else the name of the meter. */
function DeviceName({ row }: { row: DeviceRow }) {
  const entityName = useHassValue(({ states }): string | undefined =>
    row.name ? undefined : states[row.statistic]?.attributes.friendly_name,
  );
  return <>{row.name || entityName || row.statistic}</>;
}

function formatKwh(kwh: number | undefined): string {
  return kwh === undefined ? "–" : `${formatDecimal(kwh)} kWh`;
}
