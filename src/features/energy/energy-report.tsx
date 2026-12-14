import { useState } from "react";
import { Dropdown } from "@/components/dropdown";
import { Figure } from "@/components/figure";
import { ViewPicker } from "@/components/view-picker";
import { formatDecimal } from "@/lib/format";
import { t } from "@/lib/i18n";
import { EnergyBreakdown } from "./energy-breakdown";
import { EnergyChart } from "./energy-chart";
import { EnergyDevices } from "./energy-devices";
import type { EnergyNode } from "./energy-entities";
import { formatSlot, formatWholeKwh } from "./energy-format";
import { useEnergyHistory, type EnergyPeriod } from "./energy-history";
import { energyNodes } from "./energy-nodes";
import type { EnergyPaths } from "./energy-paths";
import { EnergySavings } from "./energy-savings";
import { energySubjects, sidesOf, sideTotal, type EnergySide } from "./energy-subjects";
import { describeTomorrow, useSolarForecast, type SolarForecast } from "./solar-forecast";

const periods: { value: EnergyPeriod; label: string }[] = [
  { value: "day", label: t({ en: "Day", it: "Giorno" }) },
  { value: "week", label: t({ en: "Week", it: "Settimana" }) },
  { value: "month", label: t({ en: "Month", it: "Mese" }) },
  { value: "year", label: t({ en: "Year", it: "Anno" }) },
];

const nodes = (["solar", "home", "battery", "grid"] as const).map((node) => ({
  value: node,
  ...energyNodes[node],
}));

function periodTitle(period: EnergyPeriod): string {
  switch (period) {
    case "day":
      return t({ en: "Today", it: "Oggi" });
    case "week":
      return t({ en: "Last 7 days", it: "Ultimi 7 giorni" });
    case "month":
      return t({ en: "Last 30 days", it: "Ultimi 30 giorni" });
    case "year":
      return String(new Date().getFullYear());
  }
}

/**
 * The energy of one node over a period, or at the moment selected in the chart, then
 * where the energy of the period went and what it saved and cost. The period comes first because it rules the whole
 * page; the node only the chart and the readings around it.
 */
export function EnergyReport() {
  const [node, setNode] = useState<EnergyNode>("solar");
  const [period, setPeriod] = useState<EnergyPeriod>("day");
  const [selected, setSelected] = useState<number>();
  const history = useEnergyHistory(period);
  const forecast = useSolarForecast();
  const forecastToday = node === "solar" && period === "day" ? forecast : undefined;

  const subject = energySubjects[node];
  const sides = sidesOf(subject);
  const slots = history?.slots ?? [];
  const slot = selected === undefined ? undefined : slots[selected];
  const paths = slot ? slot.paths : history?.totals;
  const slotUnit = period === "day" ? "kW" : "kWh";
  const unit = slot ? slotUnit : "kWh";

  const describe = (index: number) => {
    const { start, paths } = slots[index];
    const readings = sides.map(
      (side) =>
        `${side.label} ${formatReading(side, paths, t({ en: "unavailable", it: "non disponibile" }))} ${slotUnit}`,
    );
    return [formatSlot(start, period), ...readings].join(", ");
  };

  return (
    <div className="mt-6">
      <div className="flex min-h-11 items-center justify-between gap-4">
        <h2 className="text-subtitle whitespace-nowrap tabular-nums">{periodTitle(period)}</h2>
        <Dropdown
          label={t({ en: "Period", it: "Periodo" })}
          options={periods}
          value={period}
          onChange={setPeriod}
        />
      </div>

      <div className="mt-8">
        <ViewPicker options={nodes} value={node} onChange={setNode} />
      </div>

      <dl className="mt-6 flex gap-8">
        {sides.map((side) => (
          <Figure
            key={side.label}
            label={side.label}
            value={formatReading(side, paths, "–")}
            unit={unit}
          />
        ))}
      </dl>

      {forecastToday && <ForecastSummary forecast={forecastToday} />}

      <EnergyChart
        slots={slots}
        period={period}
        subject={subject}
        label={`${energyNodes[node].label}, ${periodTitle(period).toLowerCase()}`}
        selected={slot && selected}
        onSelect={setSelected}
        describe={describe}
        forecast={forecastToday?.todayByHour}
      />

      <div className="flex flex-col gap-8 pt-4 md:flex-row">
        {sides.map((side) => (
          <EnergyBreakdown key={side.label} side={side} paths={paths} unit={unit} />
        ))}
      </div>

      <EnergyDevices
        usage={history?.devices}
        periodStart={slots[0]?.start}
        period={periodTitle(period)}
      />

      <EnergySavings totals={history?.totals} period={periodTitle(period)} />
    </div>
  );
}

/** The legend of the dashed line, and what tomorrow should bring. */
function ForecastSummary({ forecast }: { forecast: SolarForecast }) {
  const tomorrow = describeTomorrow(forecast);

  return (
    <p className="mt-3 flex flex-wrap items-center gap-x-2 text-detail text-ink-muted tabular-nums">
      {forecast.today !== undefined && (
        <span className="inline-flex items-center gap-2">
          <span className="w-4 border-t-[1.5px] border-dashed border-ink" aria-hidden="true" />
          {t({
            en: `Forecast ${formatWholeKwh(forecast.today)}`,
            it: `Previsione ${formatWholeKwh(forecast.today)}`,
          })}
        </span>
      )}
      {forecast.today !== undefined && tomorrow && <span aria-hidden="true">·</span>}
      {tomorrow}
    </p>
  );
}

function formatReading(
  side: EnergySide,
  paths: EnergyPaths | undefined,
  unavailable: string,
): string {
  return paths ? formatDecimal(sideTotal(side, paths)) : unavailable;
}
