import type { ReactNode } from "react";
import { formatDecimal } from "@/lib/format";
import { t } from "@/lib/i18n";
import { formatMoney } from "./energy-format";
import type { EnergyPaths } from "./energy-paths";
import { useEnergyPreferences, type EnergySource } from "./energy-preferences";
import { pricedGrid, useGridPrice } from "./grid-price";

interface EnergySavingsProps {
  /** In kWh, over the period shown. */
  totals: EnergyPaths | undefined;
  /** The name of that period, as "Last 7 days". */
  period: string;
}

/**
 * What the energy bought from the grid cost, what the grid would have charged for
 * the energy the sun and the batteries gave the house, and what the energy sold
 * earned. Only with a grid price in the Energy dashboard: quadro keeps no rates of
 * its own.
 */
export function EnergySavings({ totals, period }: EnergySavingsProps) {
  const preferences = useEnergyPreferences();
  const grid = preferences && pricedGrid(preferences);
  return grid && totals ? <Savings grid={grid} totals={totals} period={period} /> : null;
}

interface SavingsProps {
  grid: EnergySource;
  totals: EnergyPaths;
  period: string;
}

function Savings({ grid, totals, period }: SavingsProps) {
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
    // Each part has its own line on phones; side by side, they share one.
    <div className="mt-12 grid gap-12 @xl:grid-cols-2 @xl:gap-8 @xl:border-t @xl:border-line @xl:pt-8">
      <MoneySection
        id="energy-savings"
        title={t({ en: "Savings", it: "Risparmio" })}
        period={period}
        total={money(notBought * price.bought + (earned ?? 0))}
      >
        <Detail
          label={t({ en: "Energy not imported", it: "Energia non prelevata" })}
          value={kwh(notBought)}
        />
        {earned !== undefined && (
          <Detail label={t({ en: "Energy exported", it: "Energia immessa" })} value={kwh(sold)} />
        )}
      </MoneySection>

      <MoneySection
        id="energy-cost"
        title={t({ en: "Cost", it: "Spesa" })}
        period={period}
        total={money(bought * price.bought)}
      >
        <Detail label={t({ en: "Energy imported", it: "Energia prelevata" })} value={kwh(bought)} />
        <Detail label={t({ en: "Price", it: "Prezzo" })} value={`${money(price.bought)}/kWh`} />
      </MoneySection>
    </div>
  );
}

interface MoneySectionProps {
  id: string;
  title: string;
  period: string;
  total: string;
  children: ReactNode;
}

function MoneySection({ id, title, period, total, children }: MoneySectionProps) {
  return (
    <section aria-labelledby={id} className="border-t border-line pt-8 @xl:border-0 @xl:pt-0">
      <h2 id={id} className="text-title">
        {title}
      </h2>
      <p className="text-detail text-ink-muted">
        {period} · {t({ en: "estimate", it: "stima" })}
      </p>

      <p className="mt-4 text-[2rem]/10 font-medium tracking-tight whitespace-nowrap tabular-nums md:text-5xl">
        {total}
      </p>

      <dl className="mt-6 grid grid-cols-2 gap-x-4 gap-y-6">{children}</dl>
    </section>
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
