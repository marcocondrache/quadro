import { t } from "@/lib/i18n";
import type { EnergyNode } from "./energy-entities";
import { energyNodes } from "./energy-nodes";

export type EnergyPower = Record<EnergyNode, number | undefined>;

export interface EnergyFlow {
  color: string;
  /** The energy runs against the usual direction: into the battery or out to the grid. */
  reversed: boolean;
}

/** Below this the sensors are noise and the readings round to zero. */
const idleWatts = 50;

/** What runs through each cable. Energy that leaves the inverter has the color of its main source. */
export function energyFlows(power: EnergyPower): Partial<Record<EnergyNode, EnergyFlow>> {
  const { solar = 0, battery = 0, grid = 0, home = 0 } = power;
  const mainColor = mainSourceColor(solar, battery, grid);
  const flows: Partial<Record<EnergyNode, EnergyFlow>> = {};

  if (solar >= idleWatts) {
    flows.solar = { color: energyNodes.solar.color, reversed: false };
  }
  if (!isIdle(battery)) {
    const charging = battery < 0;
    flows.battery = { color: charging ? mainColor : energyNodes.battery.color, reversed: charging };
  }
  if (!isIdle(grid)) {
    const exporting = grid < 0;
    flows.grid = { color: exporting ? mainColor : energyNodes.grid.color, reversed: exporting };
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
    return watts < 0
      ? t({ en: "Charging", it: "In carica" })
      : t({ en: "Discharging", it: "In scarica" });
  }
  if (node === "grid") {
    return watts < 0
      ? t({ en: "Exporting", it: "Immissione" })
      : t({ en: "Importing", it: "Prelievo" });
  }
  return undefined;
}

function isIdle(watts: number): boolean {
  return Math.abs(watts) < idleWatts;
}

function mainSourceColor(solar: number, battery: number, grid: number): string {
  if (solar >= battery && solar >= grid) {
    return energyNodes.solar.color;
  }
  return battery >= grid ? energyNodes.battery.color : energyNodes.grid.color;
}
