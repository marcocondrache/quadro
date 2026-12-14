import { SunIcon } from "@phosphor-icons/react";
import { HouseRow } from "@/features/weather/house-rows";
import { describeTomorrow, useSolarForecast } from "./solar-forecast";

/** "Sole" in Meteo's "Per la casa": tomorrow's expected production, if a forecast is set. */
export function SolarRow() {
  const forecast = useSolarForecast();
  const detail = forecast && describeTomorrow(forecast);
  if (detail === undefined) {
    return null;
  }

  return (
    <HouseRow
      href="/energia"
      icon={<SunIcon weight="fill" className="size-6" aria-hidden="true" />}
      title="Sole"
      detail={detail}
    />
  );
}
