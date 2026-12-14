import type { EnergySlot } from "./energy-history";
import { sideTotal, type EnergySide, type EnergySubject } from "./energy-subjects";

export interface ChartScale {
  /** The highest value of the chart. */
  top: number;
  /** The lowest one: 0, or negative when there is something below zero. */
  bottom: number;
  ticks: number[];
}

const mostSteps = 5;
const smallestStep = 0.5;

/** A scale with round steps that fits every slot of a subject, and `alsoFits` above zero. */
export function chartScale(
  slots: EnergySlot[],
  { above, below }: EnergySubject,
  alsoFits = 0,
): ChartScale {
  const highest = Math.max(peak(slots, above), alsoFits);
  const lowest = below ? peak(slots, below) : 0;
  const step = roundStep((highest + lowest) / mostSteps);
  const stepsAbove = Math.max(1, Math.ceil(highest / step));
  const stepsBelow = Math.floor(lowest / step);

  return {
    top: stepsAbove * step,
    bottom: -lowest,
    ticks: Array.from(
      { length: stepsAbove + stepsBelow + 1 },
      (_, index) => (stepsAbove - index) * step,
    ),
  };
}

function peak(slots: EnergySlot[], side: EnergySide): number {
  return Math.max(0, ...slots.map(({ paths }) => (paths ? sideTotal(side, paths) : 0)));
}

/** The next 1, 2 or 5, with any number of zeros. */
function roundStep(step: number): number {
  const magnitude = 10 ** Math.floor(Math.log10(Math.max(step, smallestStep)));
  const round = [1, 2, 5, 10].map((digit) => digit * magnitude);
  return round.find((candidate) => candidate >= step) ?? step;
}

/** Where a value goes, in percent from the top of the chart. */
export function percentFromTop({ top, bottom }: ChartScale, value: number): number {
  return ((top - value) / (top - bottom)) * 100;
}
