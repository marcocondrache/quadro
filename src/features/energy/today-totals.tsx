import { Figure } from "@/components/figure";
import { formatDecimal } from "@/lib/format";
import { t } from "@/lib/i18n";
import { formatShare } from "./energy-format";
import { useEnergyToday } from "./energy-today";

/**
 * What the sun made, what the house used and how much of it was its own, since
 * midnight. For the overview's tile.
 */
export function TodayTotals() {
  const today = useEnergyToday();

  return (
    <dl className="flex flex-wrap gap-x-8 gap-y-4">
      <Figure
        compact
        label={t({ en: "Produced", it: "Prodotta" })}
        value={today ? formatDecimal(today.produced) : "–"}
        unit={today && "kWh"}
      />
      <Figure
        compact
        label={t({ en: "Consumed", it: "Consumata" })}
        value={today ? formatDecimal(today.consumed) : "–"}
        unit={today && "kWh"}
      />
      <Figure
        compact
        label={t({ en: "Self-sufficiency", it: "Autosufficienza" })}
        value={today?.selfSufficiency === undefined ? "–" : formatShare(today.selfSufficiency)}
      />
    </dl>
  );
}
