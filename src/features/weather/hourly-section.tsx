import { t } from "@/lib/i18n";
import { useCurrentHour } from "./current-hour";
import { useForecastValue } from "./forecast";
import { hoursFrom } from "./forecast-readings";
import { HourlyForecast } from "./hourly-forecast";

export function HourlySection() {
  const now = useCurrentHour();
  const known = useForecastValue("hourly", (hours) => hoursFrom(hours ?? [], now).length > 0);
  if (!known) {
    return null;
  }

  return (
    <section className="mt-8 md:max-w-4xl">
      <h2 className="text-title">{t({ en: "Next 24 hours", it: "Prossime 24 ore" })}</h2>
      <div className="mt-4">
        <HourlyForecast />
      </div>
    </section>
  );
}
