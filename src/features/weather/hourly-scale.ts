export interface HourlyScale {
  top: number;
  bottom: number;
  ticks: number[];
}

const mostSteps = 4;

interface ScaleOptions {
  /** Amounts start from zero; temperatures go where the values are. */
  fromZero: boolean;
  smallestStep: number;
}

/** Round steps of 1, 2 or 5, and their multiples of ten, around every value. */
export function hourlyScale(
  values: number[],
  { fromZero, smallestStep }: ScaleOptions,
): HourlyScale {
  const lowest = fromZero ? 0 : Math.min(...values);
  const highest = Math.max(...values);
  const step = roundStep((highest - lowest) / mostSteps, smallestStep);
  const bottom = Math.floor(lowest / step) * step;
  // Flat hours still need a step to draw on.
  const top = Math.max(Math.ceil(highest / step) * step, bottom + step);
  const steps = Math.round((top - bottom) / step);

  return {
    top,
    bottom,
    ticks: Array.from({ length: steps + 1 }, (_, index) => top - index * step),
  };
}

/** A chance, from 0 to 100 percent. */
export const percentScale: HourlyScale = { top: 100, bottom: 0, ticks: [100, 50, 0] };

function roundStep(step: number, smallestStep: number): number {
  const magnitude = 10 ** Math.floor(Math.log10(Math.max(step, smallestStep)));
  const round = [1, 2, 5, 10].map((digit) => digit * magnitude);
  return Math.max(round.find((candidate) => candidate >= step) ?? step, smallestStep);
}

/** Where a value goes, in percent from the top of the chart. */
export function percentFromTop({ top, bottom }: HourlyScale, value: number): number {
  return ((top - value) / (top - bottom)) * 100;
}
