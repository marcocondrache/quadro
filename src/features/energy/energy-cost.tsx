import { Figure } from "@/components/figure";
import { Section } from "@/components/section";
import { formatDecimal } from "@/lib/format";
import { t } from "@/lib/i18n";
import { formatMoney } from "./energy-format";
import type { EnergyPaths } from "./energy-paths";
import { useEnergyPreferences, type EnergySource } from "./energy-preferences";
import { pricedGrid, useGridPrice } from "./grid-price";

/**
 * What the energy bought from the grid cost, what the grid would have charged for
 * the energy the sun and the batteries gave the house, and what the energy sold
 * earned. Only with a grid price in the Energy dashboard: quadro keeps no rates of
 * its own.
 */
export function EnergyCost({ totals }: { totals: EnergyPaths | undefined }) {
  const preferences = useEnergyPreferences();
  const grid = preferences && pricedGrid(preferences);
  return grid && totals ? <Cost grid={grid} totals={totals} /> : null;
}

function Cost({ grid, totals }: { grid: EnergySource; totals: EnergyPaths }) {
  const price = useGridPrice(grid);
  if (!price) {
    return null;
  }

  const bought = totals.gridToHome + totals.gridToBattery;
  // Energy that went from the grid to the batteries was paid for when it came back out.
  const notBought = Math.max(0, totals.solarToHome + totals.batteryToHome - totals.gridToBattery);
  const sold = totals.solarToGrid + totals.batteryToGrid;
  const earned = price.sold === undefined ? undefined : sold * price.sold;
  const money = (value: number) => formatMoney(value, price.currency);
  const kwh = (value: number) => `${formatDecimal(value)} kWh`;

  return (
    <Section
      divided
      title={t({ en: "Cost and savings", it: "Spesa e risparmio" })}
      detail={t({ en: "Estimate", it: "Stima" })}
    >
      <div className="mt-4 grid grid-cols-2 gap-x-4">
        <dl className="space-y-5">
          <Figure
            label={t({ en: "Saved", it: "Risparmiati" })}
            value={money(notBought * price.bought + (earned ?? 0))}
          />
          <Detail label={t({ en: "Not imported", it: "Non prelevata" })} value={kwh(notBought)} />
          {earned !== undefined && (
            <Detail label={t({ en: "Exported", it: "Immessa" })} value={kwh(sold)} />
          )}
        </dl>
        <dl className="space-y-5">
          <Figure label={t({ en: "Spent", it: "Spesi" })} value={money(bought * price.bought)} />
          <Detail label={t({ en: "Imported", it: "Prelevata" })} value={kwh(bought)} />
          <Detail label={t({ en: "Price", it: "Prezzo" })} value={`${money(price.bought)}/kWh`} />
        </dl>
      </div>
    </Section>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-detail text-ink-muted">{label}</dt>
      <dd className="mt-1 text-subtitle tabular-nums">{value}</dd>
    </div>
  );
}
