"use client";

import { SolarRow } from "@/features/energy/solar-row";
import { DailyForecast } from "@/features/weather/daily-forecast";
import { HouseRows } from "@/features/weather/house-rows";
import { WeatherDetails } from "@/features/weather/weather-details";
import { WeatherReport } from "@/features/weather/weather-report";
import { WeatherAttribution, WeatherStatus } from "@/features/weather/weather-status";
import { PageHeader } from "@/layout/page-header";
import { t } from "@/lib/i18n";

export default function WeatherPage() {
  return (
    <section>
      <PageHeader title={t({ en: "Weather", it: "Meteo" })} status={<WeatherStatus />} />
      <WeatherReport />
      <DailyForecast />
      <WeatherDetails />
      <HouseRows>
        <SolarRow />
      </HouseRows>
      <WeatherAttribution />
    </section>
  );
}
