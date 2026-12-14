import { formatDegrees, joinDetails } from "@/lib/format";
import { useHassValue } from "@/lib/hass/hooks";
import { numberAttribute } from "./climate";
import { useHeatPumpActivity } from "./heat-pump";
import { statusLabels } from "./heating-labels";
import { heatingSettings } from "./heating-settings";

const [mainZone] = heatingSettings.entities.zones;

/** For the menu row, for example "Interno 21,5° · In funzione". */
export function useHeatingDetail(): string | undefined {
  const inside = useHassValue(({ states }) =>
    numberAttribute(states[mainZone.entityId]?.attributes.current_temperature),
  );
  const activity = useHeatPumpActivity();
  const detail = joinDetails(
    inside === undefined ? undefined : `Interno ${formatDegrees(inside)}`,
    activity && statusLabels[activity],
  );

  return detail || undefined;
}
