import { t } from "@/lib/i18n";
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
      label: t({ en: "Total produced", it: "Totale prodotta" }),
      partsLabel: t({ en: "Used by", it: "Utilizzata da" }),
      parts: [
        { node: "home", path: "solarToHome" },
        { node: "battery", path: "solarToBattery" },
        { node: "grid", path: "solarToGrid" },
      ],
      share: {
        label: t({ en: "Self-consumption", it: "Autoconsumo" }),
        paths: ["solarToHome", "solarToBattery"],
      },
    },
  },
  home: {
    above: {
      label: t({ en: "Total consumed", it: "Totale consumata" }),
      partsLabel: t({ en: "Coming from", it: "Proveniente da" }),
      parts: [
        { node: "solar", path: "solarToHome" },
        { node: "battery", path: "batteryToHome" },
        { node: "grid", path: "gridToHome" },
      ],
      share: {
        label: t({ en: "Self-sufficiency", it: "Autosufficienza" }),
        paths: selfSufficientPaths,
      },
    },
  },
  battery: {
    above: {
      label: t({ en: "Discharged", it: "Scaricata" }),
      partsLabel: t({ en: "Discharged to", it: "Scaricata verso" }),
      parts: [
        { node: "home", path: "batteryToHome" },
        { node: "grid", path: "batteryToGrid" },
      ],
    },
    below: {
      label: t({ en: "Charged", it: "Caricata" }),
      partsLabel: t({ en: "Charged from", it: "Caricata da" }),
      parts: [
        { node: "solar", path: "solarToBattery" },
        { node: "grid", path: "gridToBattery" },
      ],
    },
  },
  grid: {
    above: {
      label: t({ en: "Imported", it: "Prelevata" }),
      partsLabel: t({ en: "Imported for", it: "Prelevata per" }),
      parts: [
        { node: "home", path: "gridToHome" },
        { node: "battery", path: "gridToBattery" },
      ],
    },
    below: {
      label: t({ en: "Exported", it: "Immessa" }),
      partsLabel: t({ en: "Exported from", it: "Immessa da" }),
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
