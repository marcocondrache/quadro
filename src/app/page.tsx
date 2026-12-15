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
import { t } from "@/lib/i18n";
import { useWideScreen } from "@/lib/use-wide-screen";
import { PageTransition } from "@/layout/page-transition";

export default function OverviewPage() {
  const wide = useWideScreen();

  return (
    <PageTransition>
      {/* No title above it, so the sky reaches up to the header. */}
      <div className="-mt-6 md:-mt-4">
        <EnergyHouse />
      </div>
      <QuickControls />
      {/* No heading, as Tesla shows none above its charging card. Empty, it takes no space. */}
      <section
        aria-label={t({ en: "Now", it: "Adesso" })}
        className="-mx-5 mt-4 flex flex-col gap-3 empty:hidden md:mx-0"
      >
        <NowPlayingCard />
        <RobotCard onlyWhileWorking />
        <SurplusTip />
      </section>
      {wide ? (
        // The menu is in the side column here, so the space goes to content.
        <div className="mt-6 grid gap-4 @2xl:grid-cols-2">
          <Tile
            title={t({ en: "Weather", it: "Meteo" })}
            href="/weather"
            className="@2xl:col-span-2"
          >
            <WeatherNow />
          </Tile>
          <Tile title={t({ en: "Today", it: "Oggi" })} href="/energy">
            <TodayTotals />
          </Tile>
          <Tile title={t({ en: "Heating", it: "Riscaldamento" })} href="/heating">
            <HeatingSummary />
          </Tile>
        </div>
      ) : (
        <div className="-mx-5 mt-2">
          <OverviewNav />
        </div>
      )}
    </PageTransition>
  );
}
