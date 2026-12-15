import { useTotalsToday } from "./energy-history";
import { energySubjects, selfSufficientPaths, shareOf, sideTotal } from "./energy-subjects";

export interface EnergyToday {
  /** In kWh. */
  produced: number;
  consumed: number;
  /** The share of the house's energy that did not come from the grid, from 0 to 1. */
  selfSufficiency: number | undefined;
}

const { solar, home } = energySubjects;

/** Today's totals, as the day on the energy page has them. Undefined until they arrive. */
export function useEnergyToday(): EnergyToday | undefined {
  const totals = useTotalsToday();
  if (!totals) {
    return undefined;
  }
  return {
    produced: sideTotal(solar.above, totals),
    consumed: sideTotal(home.above, totals),
    selfSufficiency: shareOf(home.above, totals, selfSufficientPaths),
  };
}
