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
      <Total
        label={t({ en: "Produced", it: "Prodotta" })}
        value={today && formatDecimal(today.produced)}
        unit="kWh"
      />
      <Total
        label={t({ en: "Consumed", it: "Consumata" })}
        value={today && formatDecimal(today.consumed)}
        unit="kWh"
      />
      <Total
        label={t({ en: "Self-sufficiency", it: "Autosufficienza" })}
        value={
          today?.selfSufficiency === undefined ? undefined : formatShare(today.selfSufficiency)
        }
      />
    </dl>
  );
}

interface TotalProps {
  label: string;
  /** Undefined while unknown. */
  value: string | undefined;
  unit?: string;
}

function Total({ label, value, unit }: TotalProps) {
  return (
    <div>
      <dt className="text-detail text-ink-muted">{label}</dt>
      <dd className="mt-1 text-[2rem]/10 font-medium tracking-tight whitespace-nowrap tabular-nums">
        {value ?? "–"}
        {unit && value !== undefined && (
          <span className="ml-1.5 text-detail text-ink-muted">{unit}</span>
        )}
      </dd>
    </div>
  );
}
