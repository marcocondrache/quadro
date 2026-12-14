"use client";

import { Tile } from "@/components/tile";
import { RobotCard } from "@/features/cleaning/robot-card";
import { QuickControls } from "@/features/controls/quick-controls";
import { EnergyHouse } from "@/features/energy/energy-house";
import { SurplusTip } from "@/features/energy/surplus-tip";
import { TodayTotals } from "@/features/energy/today-totals";
import { HeatingSummary } from "@/features/heating/heating-summary";
import { NowPlayingCard } from "@/features/media/now-playing-card";
import { WeatherNow } from "@/features/weather/weather-now";
import { OverviewNav } from "@/layout/app-nav";
import { useWideScreen } from "@/lib/use-wide-screen";

export default function OverviewPage() {
  const wide = useWideScreen();

  return (
    <section>
      <EnergyHouse />
      <QuickControls />
      {/* No heading, as Tesla shows none above its charging card. Empty, it takes no space. */}
      <section
        aria-label="Adesso"
        className="-mx-5 mt-4 flex flex-col gap-3 empty:hidden md:mx-0 md:max-w-4xl"
      >
        <NowPlayingCard />
        <RobotCard onlyWhileWorking />
        <SurplusTip />
      </section>
      {wide ? (
        // The menu is in the side column here, so the space goes to content.
        <div className="mt-6 grid max-w-4xl gap-4 lg:grid-cols-2">
          <Tile title="Meteo" href="/meteo" className="lg:col-span-2">
            <WeatherNow />
          </Tile>
          <Tile title="Oggi" href="/energia">
            <TodayTotals />
          </Tile>
          <Tile title="Riscaldamento" href="/riscaldamento">
            <HeatingSummary />
          </Tile>
        </div>
      ) : (
        <div className="-mx-5 mt-2">
          <OverviewNav />
        </div>
      )}
    </section>
  );
}
