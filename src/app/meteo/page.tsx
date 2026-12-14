"use client";

import { SolarRow } from "@/features/energy/solar-row";
import { DailyForecast } from "@/features/weather/daily-forecast";
import { HourlySection } from "@/features/weather/hourly-section";
import { HouseRows } from "@/features/weather/house-rows";
import { WeatherDetails } from "@/features/weather/weather-details";
import { WeatherHouse } from "@/features/weather/weather-house";
import { WeatherAttribution, WeatherStatus } from "@/features/weather/weather-status";
import { PageHeader } from "@/layout/page-header";

export default function WeatherPage() {
  return (
    <section>
      <PageHeader title="Meteo" status={<WeatherStatus />} />
      <WeatherHouse />
      <HourlySection />
      <DailyForecast />
      <WeatherDetails />
      <HouseRows>
        <SolarRow />
      </HouseRows>
      <WeatherAttribution />
    </section>
  );
}
