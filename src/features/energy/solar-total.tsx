import { formatDecimal } from "@/lib/format";
import { useSolarToday } from "./solar-today";

export function SolarTotal() {
  const kwh = useSolarToday();

  return (
    <div className="mt-8">
      <h2 className="text-title">Oggi</h2>
      <p className="mt-3 text-detail text-ink-muted">Totale prodotta</p>
      <p className="text-5xl font-medium tracking-tight tabular-nums">
        {kwh === undefined ? (
          <>
            <span aria-hidden="true">–</span>
            <span className="sr-only">non disponibile</span>
          </>
        ) : (
          formatDecimal(kwh)
        )}
        <span className="ml-2 text-row text-ink-muted">kWh</span>
      </p>
    </div>
  );
}
