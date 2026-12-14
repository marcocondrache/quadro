import { formatDegrees, joinDetails } from "@/lib/format";
import { useHassValue } from "@/lib/hass/hooks";
import { t } from "@/lib/i18n";
import { numberAttribute } from "./climate";
import { useHeatPumpActivity } from "./heat-pump";
import { statusLabels } from "./heating-labels";
import { heatingSettings } from "./heating-settings";

const [mainZone] = heatingSettings.entities.zones;

/** For the menu row, for example "Inside 21.5° · Running". */
export function useHeatingDetail(): string | undefined {
  const inside = useHassValue(({ states }) =>
    numberAttribute(states[mainZone.entityId]?.attributes.current_temperature),
  );
  const activity = useHeatPumpActivity();
  const detail = joinDetails(
    inside === undefined
      ? undefined
      : t({ en: `Inside ${formatDegrees(inside)}`, it: `Interno ${formatDegrees(inside)}` }),
    activity && statusLabels[activity],
  );

  return detail || undefined;
}
