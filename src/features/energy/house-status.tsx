import { LightningIcon } from "@phosphor-icons/react";
import type { HassEntities } from "home-assistant-js-websocket";
import { useHassValue } from "@/lib/hass/hooks";
import { watts } from "@/lib/hass/power";
import { formatDecimal } from "@/lib/format";
import { useEnergyEntities } from "./energy-entities";

/** Below this the sensors are noise. */
const idleWatts = 50;

export type GridState =
  | { kind: "autonomous" }
  /** In kW, rounded to the tenth shown. */
  | { kind: "selling"; kilowatts: number }
  | { kind: "buying"; kilowatts: number };

export interface HouseStatus {
  /** In percent. Undefined without batteries. */
  batteryLevel: number | undefined;
  charging: boolean;
  /** Undefined without a grid sensor. */
  grid: GridState | undefined;
}

/**
 * The batteries and the grid in a few words. It reads the same entities as the
 * energy house, rounded to what is shown, so it re-renders only when the words change.
 */
export function useHouseStatus(): HouseStatus {
  const { power, batteryLevel } = useEnergyEntities();

  const level = useHassValue(({ states }) => {
    const value = Number.parseFloat(batteryLevel ? (states[batteryLevel]?.state ?? "") : "");
    return Number.isFinite(value) ? Math.round(value) : undefined;
  });
  const charging = useHassValue(({ states }) => totalWatts(states, power.battery) <= -idleWatts);
  const gridTenths = useHassValue(({ states }) => {
    const grid = totalWatts(states, power.grid);
    if (Math.abs(grid) < idleWatts) {
      return 0;
    }
    return Math.round(grid / 100);
  });

  return { batteryLevel: level, charging, grid: gridState(gridTenths) };
}

/** Not a number while a sensor is missing or unavailable. */
export function totalWatts(states: HassEntities, entityIds: string[]): number {
  return entityIds.length === 0
    ? Number.NaN
    : entityIds.reduce((sum, entityId) => sum + watts(states, entityId), 0);
}

/** The grid gives less than 50 W: the house runs on its own. */
function gridState(tenths: number): GridState | undefined {
  if (Number.isNaN(tenths)) {
    return undefined;
  }
  if (tenths === 0) {
    return { kind: "autonomous" };
  }
  return tenths < 0
    ? { kind: "selling", kilowatts: -tenths / 10 }
    : { kind: "buying", kilowatts: tenths / 10 };
}

/** For example "Casa autonoma", "In rete 2,4 kW" or "Dalla rete 1,2 kW". */
export function describeGrid(grid: GridState): string {
  switch (grid.kind) {
    case "autonomous":
      return "Casa autonoma";
    case "selling":
      return `In rete ${formatDecimal(grid.kilowatts)} kW`;
    case "buying":
      return `Dalla rete ${formatDecimal(grid.kilowatts)} kW`;
  }
}

/**
 * The status under the title of the overview, as under a car's name: the
 * batteries' level, green with a bolt while they charge, then what the grid does.
 */
export function HouseStatusLine() {
  const { batteryLevel, charging, grid } = useHouseStatus();
  const phrase = grid && describeGrid(grid);

  return (
    <span className="inline-flex items-center gap-1.5 tabular-nums">
      {batteryLevel !== undefined && (
        <span
          data-charging={charging || undefined}
          className="inline-flex items-center gap-1.5 text-ink data-charging:text-battery"
        >
          <BatteryGlyph level={batteryLevel} />
          {batteryLevel}%
          {charging && (
            <>
              <LightningIcon weight="fill" className="size-4" aria-hidden="true" />
              <span className="sr-only">in carica</span>
            </>
          )}
        </span>
      )}
      {phrase && (
        <span className="text-ink-muted">
          {batteryLevel !== undefined && "· "}
          {phrase}
        </span>
      )}
    </span>
  );
}

/** A battery on its side, filled to the level in the current color. */
function BatteryGlyph({ level }: { level: number }) {
  const fill = Math.min(Math.max(level, 0), 100) / 100;

  return (
    <svg viewBox="0 0 26 12" className="h-3 w-[1.625rem]" aria-hidden="true">
      <rect x="0" y="0" width="23" height="12" rx="2.5" fill="currentColor" opacity="0.25" />
      <rect x="0" y="0" width={23 * fill} height="12" rx="2.5" fill="currentColor" />
      <rect x="24" y="3.5" width="2" height="5" rx="1" fill="currentColor" opacity="0.25" />
    </svg>
  );
}
