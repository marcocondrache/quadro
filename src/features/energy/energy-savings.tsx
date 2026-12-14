import { formatMoney } from "./energy-format";
import type { EnergyPaths } from "./energy-paths";
import { useEnergyPreferences, type EnergySource } from "./energy-preferences";
import { pricedGrid, useGridPrice } from "./grid-price";

interface EnergySavingsProps {
  /** In kWh, over the period shown. */
  totals: EnergyPaths | undefined;
}

/**
 * What the grid would have charged for the energy the sun and the batteries gave
 * the house, and what the energy sold earned. Only with a grid price in the Energy
 * dashboard: quadro keeps no rates of its own.
 */
export function EnergySavings({ totals }: EnergySavingsProps) {
  const preferences = useEnergyPreferences();
  const grid = preferences && pricedGrid(preferences);
  return grid && totals ? <Savings grid={grid} totals={totals} /> : null;
}

function Savings({ grid, totals }: { grid: EnergySource; totals: EnergyPaths }) {
  const price = useGridPrice(grid);
  if (!price) {
    return null;
  }

  // Energy that went from the grid to the batteries was paid for when it came back out.
  const notBought =
    Math.max(0, totals.solarToHome + totals.batteryToHome - totals.gridToBattery) * price.bought;
  const sold =
    price.sold === undefined ? undefined : (totals.solarToGrid + totals.batteryToGrid) * price.sold;
  const money = (value: number) => formatMoney(value, price.currency);

  return (
    <section aria-labelledby="energy-savings" className="mt-10 border-t border-line pt-8">
      <h2 id="energy-savings" className="text-row">
        Risparmio
      </h2>
      <p className="text-detail text-ink-muted">Stima</p>

      <p className="mt-6 text-[2rem]/10 font-medium tracking-tight tabular-nums md:text-5xl">
        {money(notBought + (sold ?? 0))}
      </p>
      <p className="mt-1 text-detail text-ink-muted">Risparmiati</p>

      <dl className="mt-6 grid grid-cols-2 gap-4">
        <div>
          <dt className="text-detail text-ink-muted">Energia non prelevata</dt>
          <dd className="mt-1 text-subtitle tabular-nums">{money(notBought)}</dd>
        </div>
        {sold !== undefined && (
          <div>
            <dt className="text-detail text-ink-muted">Energia immessa</dt>
            <dd className="mt-1 text-subtitle tabular-nums">{money(sold)}</dd>
          </div>
        )}
      </dl>
    </section>
  );
}
