import { createFileRoute } from "@tanstack/react-router";
import { useEntity, useHassValue, useUser } from "@/lib/hass/hooks";

export const Route = createFileRoute("/")({ component: Overview });

function Overview() {
  const user = useUser();
  const sun = useEntity("sun.sun");
  const entityCount = useHassValue((state) => Object.keys(state.states).length);

  return (
    <section className="space-y-2 pt-6">
      <h1 className="text-3xl font-semibold">{user ? `Ciao, ${user.name}` : "Ciao"}</h1>
      <p className="text-neutral-400">
        {entityCount} entità · il sole è {sun?.state === "above_horizon" ? "sopra" : "sotto"}{" "}
        l'orizzonte
      </p>
    </section>
  );
}
