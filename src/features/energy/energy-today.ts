import { useEnergyHistory } from "./energy-history";
import { energySubjects, selfSufficientPaths, shareOf, sideTotal } from "./energy-subjects";

export interface EnergyToday {
  /** In kWh. */
  produced: number;
  consumed: number;
  /** The share of the house's energy that did not come from the grid, from 0 to 1. */
  selfSufficiency: number | undefined;
}

const { solar, home } = energySubjects;

/**
 * Today's totals, from the same history as the day on the energy page: while both
 * are on screen, they share its requests. Undefined until it arrives.
 */
export function useEnergyToday(): EnergyToday | undefined {
  const totals = useEnergyHistory("day")?.totals;
  if (!totals) {
    return undefined;
  }
  return {
    produced: sideTotal(solar.above, totals),
    consumed: sideTotal(home.above, totals),
    selfSufficiency: shareOf(home.above, totals, selfSufficientPaths),
  };
}
