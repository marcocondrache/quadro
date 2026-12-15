import { clamp } from "@ui-sdk/core/number";
import { t } from "@/lib/i18n";
import type { EnergyNode } from "./energy-entities";
import { energyNodes } from "./energy-nodes";
import { tracePaths } from "./energy-paths";

export type EnergyPower = Record<EnergyNode, number | undefined>;

export interface EnergyFlow {
  /** False while nothing worth showing runs through the cable. */
  flowing: boolean;
  /** The energy runs against the usual direction: into the battery or out to the grid. */
  reversed: boolean;
  /** How many times the usual speed the energy runs at. */
  speed: number;
  /** The color of each conduit of the cable. */
  colors: string[];
}

/** Some of the watts in a cable, and where they come from. */
interface Share {
  source: EnergyNode;
  watts: number;
}

/** Below this the sensors are noise and the readings round to zero. */
const idleWatts = 50;

/** The power that runs at the usual speed. */
const usualWatts = 2000;

/** What runs through each cable. Energy that leaves the inverter has the colors of its sources. */
export function energyFlows(power: EnergyPower): Record<EnergyNode, EnergyFlow> {
  const { solar = 0, battery = 0, grid = 0, home = 0 } = power;
  const paths = tracePaths({
    solar: Math.max(0, solar),
    fromBattery: Math.max(0, battery),
    toBattery: Math.max(0, -battery),
    fromGrid: Math.max(0, grid),
    toGrid: Math.max(0, -grid),
  });

  return {
    solar: energyFlow(Math.max(0, solar), [{ source: "solar", watts: solar }]),
    battery: energyFlow(
      battery,
      battery < 0
        ? [
            { source: "grid", watts: paths.gridToBattery },
            { source: "solar", watts: paths.solarToBattery },
          ]
        : [{ source: "battery", watts: battery }],
    ),
    grid: energyFlow(
      grid,
      grid < 0
        ? // This cable has a single conduit.
          [
            mainShare([
              { source: "battery", watts: paths.batteryToGrid },
              { source: "solar", watts: paths.solarToGrid },
            ]),
          ]
        : [{ source: "grid", watts: grid }],
    ),
    home: energyFlow(Math.max(0, home), [
      { source: "grid", watts: paths.gridToHome },
      { source: "battery", watts: paths.batteryToHome },
      { source: "solar", watts: paths.solarToHome },
    ]),
  };
}

function energyFlow(watts: number, shares: Share[]): EnergyFlow {
  return {
    flowing: !isIdle(watts),
    reversed: watts < 0,
    // Grows slower than the power, so that a few hundred watts still move and the oven doesn't blur.
    speed: clamp(Math.sqrt(Math.abs(watts) / usualWatts), 0.5, 2),
    colors: conduitColors(shares),
  };
}

/**
 * The colors of two conduits that each carry half of the energy: the main source
 * has both, unless another brings at least the quarter that rounds up to a half.
 */
function conduitColors(shares: Share[]): string[] {
  const total = shares.reduce((sum, { watts }) => sum + watts, 0);
  const [main, second = main] = shares.toSorted((a, b) => b.watts - a.watts);
  const conduits = second.watts > total / 4 ? [main, second] : [main, main];

  // In a fixed order, so that two sources about as strong don't keep swapping places.
  return conduits
    .toSorted((a, b) => shares.indexOf(a) - shares.indexOf(b))
    .map(({ source }) => energyNodes[source].color);
}

function mainShare(shares: Share[]): Share {
  return shares.reduce((main, share) => (share.watts > main.watts ? share : main));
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
