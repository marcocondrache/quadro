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
}

export interface EnergySubject {
  above: EnergySide;
  /** The opposite direction, drawn below zero. */
  below?: EnergySide;
}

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
