"use client";

import { SolarRow } from "@/features/energy/solar-row";
import { DailyForecast } from "@/features/weather/daily-forecast";
import { HouseRows } from "@/features/weather/house-rows";
import { WeatherDetails } from "@/features/weather/weather-details";
import { WeatherReport } from "@/features/weather/weather-report";
import { WeatherAttribution, WeatherStatus } from "@/features/weather/weather-status";
import { PageHeader } from "@/layout/page-header";
import { t } from "@/lib/i18n";
import { PageTransition } from "@/layout/page-transition";

export default function WeatherPage() {
  return (
    <PageTransition>
      <PageHeader title={t({ en: "Weather", it: "Meteo" })} status={<WeatherStatus />} />
      <WeatherReport />
      <DailyForecast />
      <WeatherDetails />
      <HouseRows>
        <SolarRow />
      </HouseRows>
      <WeatherAttribution />
    </PageTransition>
  );
}
