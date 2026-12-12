import { createFileRoute } from "@tanstack/react-router";
import { Reading } from "@/components/reading";
import { useEntity, useHassValue, useUser } from "@/lib/hass/hooks";

export const Route = createFileRoute("/")({ component: Overview });

function Overview() {
  const user = useUser();
  const sun = useEntity("sun.sun");
  const entityCount = useHassValue((state) => Object.keys(state.states).length);

  return (
    <section>
      <h1 className="text-title">{user ? `Ciao, ${user.name}` : "Ciao"}</h1>
      <dl className="mt-8 flex flex-wrap gap-x-10 gap-y-6">
        <Reading label="Entità" value={entityCount} />
        <Reading
          label="Sole"
          value={sun?.state === "above_horizon" ? "Sopra l'orizzonte" : "Sotto l'orizzonte"}
        />
      </dl>
    </section>
  );
}
