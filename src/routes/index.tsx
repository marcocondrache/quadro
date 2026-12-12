import { createFileRoute } from "@tanstack/react-router";
import { EnergyHouse } from "@/components/energy-house";
import { WeatherLine } from "@/components/weather-line";
import { useUser } from "@/lib/hass/hooks";

export const Route = createFileRoute("/")({ component: Overview });

function Overview() {
  const user = useUser();

  return (
    <section>
      <h1 className="text-title">{user ? `Ciao, ${user.name}` : "Ciao"}</h1>
      <WeatherLine />
      <EnergyHouse />
    </section>
  );
}
