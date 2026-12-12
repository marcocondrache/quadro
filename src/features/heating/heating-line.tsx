import { formatDegrees, joinDetails } from "@/lib/format";
import { useHeatPumpActivity, useOutsideTemperature } from "./heat-pump";
import { statusLabels } from "./heating-labels";

export function HeatingLine() {
  const activity = useHeatPumpActivity();
  const outside = useOutsideTemperature();

  return (
    // The height holds the line until the values arrive.
    <p className="min-h-[1lh] text-center text-detail text-ink/70 md:text-left">
      {joinDetails(
        activity && statusLabels[activity],
        outside === undefined ? undefined : `Esterno ${formatDegrees(outside)}`,
      )}
    </p>
  );
}
