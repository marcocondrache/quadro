import { createFileRoute } from "@tanstack/react-router";
import { OverviewNav } from "@/layout/app-nav";
import { QuickControls } from "@/features/controls/quick-controls";
import { EnergyHouse } from "@/features/energy/energy-house";
import { WeatherLine } from "@/features/weather/weather-line";
import { useUser } from "@/lib/hass/hooks";

export const Route = createFileRoute("/")({ component: Overview });

function Overview() {
  const user = useUser();

  return (
    <section>
      <h1 className="text-title">{user ? `Ciao, ${user.name}` : "Ciao"}</h1>
      <WeatherLine />
      <EnergyHouse />
      <QuickControls />
      <div className="-mx-5 mt-2 md:hidden">
        <OverviewNav />
      </div>
    </section>
  );
}
