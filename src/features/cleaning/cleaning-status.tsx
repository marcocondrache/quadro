import { joinDetails } from "@/lib/format";
import { useHassValue } from "@/lib/hass/hooks";
import { batteryLevel, formatPercent, robotId } from "./robot";
import { stateLabels } from "./robot-labels";

/** For example "Alla base · Batteria 100%". */
export function CleaningStatus() {
  return useHassValue(({ states }) => {
    const battery = batteryLevel(states);
    return joinDetails(
      stateLabels[states[robotId]?.state ?? ""],
      battery === undefined ? undefined : `Batteria ${formatPercent(battery)}`,
    );
  });
}
