import type { EnergyNode } from "./energy-entities";
import type { EnergyPaths } from "./energy-paths";

/** A share of the energy of a subject: where it came from, or where it went. */
export interface EnergyPart {
  node: EnergyNode;
  path: keyof EnergyPaths;
}

/** The energy that a subject moves in one direction. Its total is the sum of its parts. */
export interface EnergySide {
  label: string;
  partsLabel: string;
  /** Piled up in the chart from the first to the last. */
  parts: EnergyPart[];
  /** The share of the total that some of the parts make, named in the header of the breakdown. */
  share?: { label: string; paths: (keyof EnergyPaths)[] };
}

export interface EnergySubject {
  above: EnergySide;
  /** The opposite direction, drawn below zero. */
  below?: EnergySide;
}

/** The energy the house got from the sun and the batteries: what did not come from the grid. */
export const selfSufficientPaths: (keyof EnergyPaths)[] = ["solarToHome", "batteryToHome"];

/** What the energy page tells about each node. */
export const energySubjects: Record<EnergyNode, EnergySubject> = {
  solar: {
    above: {
      label: "Totale prodotta",
      partsLabel: "Utilizzata da",
      parts: [
        { node: "home", path: "solarToHome" },
        { node: "battery", path: "solarToBattery" },
        { node: "grid", path: "solarToGrid" },
      ],
      share: { label: "Autoconsumo", paths: ["solarToHome", "solarToBattery"] },
    },
  },
  home: {
    above: {
      label: "Totale consumata",
      partsLabel: "Proveniente da",
      parts: [
        { node: "solar", path: "solarToHome" },
        { node: "battery", path: "batteryToHome" },
        { node: "grid", path: "gridToHome" },
      ],
      share: { label: "Autosufficienza", paths: selfSufficientPaths },
    },
  },
  battery: {
    above: {
      label: "Scaricata",
      partsLabel: "Scaricata verso",
      parts: [
        { node: "home", path: "batteryToHome" },
        { node: "grid", path: "batteryToGrid" },
      ],
    },
    below: {
      label: "Caricata",
      partsLabel: "Caricata da",
      parts: [
        { node: "solar", path: "solarToBattery" },
        { node: "grid", path: "gridToBattery" },
      ],
    },
  },
  grid: {
    above: {
      label: "Prelevata",
      partsLabel: "Prelevata per",
      parts: [
        { node: "home", path: "gridToHome" },
        { node: "battery", path: "gridToBattery" },
      ],
    },
    below: {
      label: "Immessa",
      partsLabel: "Immessa da",
      parts: [
        { node: "solar", path: "solarToGrid" },
        { node: "battery", path: "batteryToGrid" },
      ],
    },
  },
};

export function sidesOf({ above, below }: EnergySubject): EnergySide[] {
  return below ? [above, below] : [above];
}

export function sideTotal({ parts }: EnergySide, paths: EnergyPaths): number {
  return parts.reduce((sum, { path }) => sum + paths[path], 0);
}

/** The share of a side made of some of its paths, from 0 to 1. Undefined when nothing moved. */
export function shareOf(
  side: EnergySide,
  paths: EnergyPaths,
  shared: (keyof EnergyPaths)[],
): number | undefined {
  const total = sideTotal(side, paths);
  const part = shared.reduce((sum, path) => sum + paths[path], 0);
  return total > 0 ? part / total : undefined;
}
