import { formatDegrees, joinDetails } from "@/lib/format";
import { t } from "@/lib/i18n";
import { useHeatPumpActivity, useOutsideTemperature } from "./heat-pump";
import { statusLabels } from "./heating-labels";

/** The status line under the title of the heating page. */
export function HeatingLine() {
  const activity = useHeatPumpActivity();
  const outside = useOutsideTemperature();

  return joinDetails(
    activity && statusLabels[activity],
    outside === undefined
      ? undefined
      : t({ en: `Outside ${formatDegrees(outside)}`, it: `Esterno ${formatDegrees(outside)}` }),
  );
}
