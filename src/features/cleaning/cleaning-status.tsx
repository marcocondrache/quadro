import { joinDetails } from "@/lib/format";
import { useHassValue } from "@/lib/hass/hooks";
import { t } from "@/lib/i18n";
import { batteryLevel, formatPercent, robotId } from "./robot";
import { stateLabels } from "./robot-labels";

/** For example "Docked · Battery 100%". */
export function CleaningStatus() {
  return useHassValue(({ states }) => {
    const battery = batteryLevel(states);
    return joinDetails(
      stateLabels[states[robotId]?.state ?? ""],
      battery === undefined
        ? undefined
        : t({
            en: `Battery ${formatPercent(battery)}`,
            it: `Batteria ${formatPercent(battery)}`,
          }),
    );
  });
}
