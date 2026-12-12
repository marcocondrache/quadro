import type { EnergyNode } from "@/lib/hass/energy";

export type EnergyPower = Record<EnergyNode, number | undefined>;

export interface EnergyFlow {
  color: string;
  /** The energy runs against the usual direction: into the battery or out to the grid. */
  reversed: boolean;
}

/** Below this the sensors are noise and the readings round to zero. */
const idleWatts = 50;

const colors = {
  solar: "var(--color-solar)",
  battery: "var(--color-battery)",
  grid: "var(--color-grid)",
};

/** What runs through each cable. Energy that leaves the inverter has the color of its main source. */
export function energyFlows(power: EnergyPower): Partial<Record<EnergyNode, EnergyFlow>> {
  const { solar = 0, battery = 0, grid = 0, home = 0 } = power;
  const mainColor = mainSourceColor(solar, battery, grid);
  const flows: Partial<Record<EnergyNode, EnergyFlow>> = {};

  if (solar >= idleWatts) {
    flows.solar = { color: colors.solar, reversed: false };
  }
  if (!isIdle(battery)) {
    const charging = battery < 0;
    flows.battery = { color: charging ? mainColor : colors.battery, reversed: charging };
  }
  if (!isIdle(grid)) {
    const exporting = grid < 0;
    flows.grid = { color: exporting ? mainColor : colors.grid, reversed: exporting };
  }
  if (home >= idleWatts) {
    flows.home = { color: mainColor, reversed: false };
  }
  return flows;
}

/** Says in words which way the battery and the grid go, which the cables show only in motion. */
export function flowDirection(node: EnergyNode, watts: number): string | undefined {
  if (isIdle(watts)) {
    return undefined;
  }
  if (node === "battery") {
    return watts < 0 ? "In carica" : "In scarica";
  }
  if (node === "grid") {
    return watts < 0 ? "Immissione" : "Prelievo";
  }
  return undefined;
}

function isIdle(watts: number): boolean {
  return Math.abs(watts) < idleWatts;
}

function mainSourceColor(solar: number, battery: number, grid: number): string {
  if (solar >= battery && solar >= grid) {
    return colors.solar;
  }
  return battery >= grid ? colors.battery : colors.grid;
}
