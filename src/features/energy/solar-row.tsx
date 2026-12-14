import { SunIcon } from "@phosphor-icons/react";
import { HouseRow } from "@/features/weather/house-rows";
import { t } from "@/lib/i18n";
import { describeTomorrow, useSolarForecast } from "./solar-forecast";

/** "Sun" in Weather's "For the house": tomorrow's expected production, if a forecast is set. */
export function SolarRow() {
  const forecast = useSolarForecast();
  const detail = forecast && describeTomorrow(forecast);
  if (detail === undefined) {
    return null;
  }

  return (
    <HouseRow
      href="/energy"
      icon={<SunIcon weight="fill" className="size-6" aria-hidden="true" />}
      title={t({ en: "Sun", it: "Sole" })}
      detail={detail}
    />
  );
}
