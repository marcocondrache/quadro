export interface TemperatureScale {
  top: number;
  bottom: number;
  ticks: number[];
}

const mostSteps = 4;

/** Round steps of 1, 2 or 5 degrees, and their multiples of ten, around every temperature. */
export function temperatureScale(temperatures: number[]): TemperatureScale {
  const lowest = Math.min(...temperatures);
  const highest = Math.max(...temperatures);
  const step = roundStep((highest - lowest) / mostSteps);
  const bottom = Math.floor(lowest / step) * step;
  // A flat day still needs a step to draw on.
  const top = Math.max(Math.ceil(highest / step) * step, bottom + step);
  const steps = Math.round((top - bottom) / step);

  return {
    top,
    bottom,
    ticks: Array.from({ length: steps + 1 }, (_, index) => top - index * step),
  };
}

function roundStep(step: number): number {
  const magnitude = 10 ** Math.floor(Math.log10(Math.max(step, 1)));
  const round = [1, 2, 5, 10].map((digit) => digit * magnitude);
  return round.find((candidate) => candidate >= step) ?? step;
}

/** Where a temperature goes, in percent from the top of the chart. */
export function percentFromTop({ top, bottom }: TemperatureScale, degrees: number): number {
  return ((top - degrees) / (top - bottom)) * 100;
}
