import { useHeatPumpActivity, useOutsideTemperature } from "@/lib/hass/heating";
import { formatDegrees } from "./format";
import { statusLabels } from "./heating-labels";

export function HeatingLine() {
  const activity = useHeatPumpActivity();
  const outside = useOutsideTemperature();
  const parts = [
    activity && statusLabels[activity],
    outside !== undefined && `Esterno ${formatDegrees(outside)}`,
  ];

  return (
    // The height holds the line until the values arrive.
    <p className="min-h-[1lh] text-center text-detail text-ink/70 md:text-left">
      {parts.filter(Boolean).join(" · ")}
    </p>
  );
}
