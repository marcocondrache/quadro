import { ToggleSwitch } from "@/components/toggle-switch";
import { isAvailable, useEntity, useEntityService } from "@/lib/hass/hooks";
import { t } from "@/lib/i18n";
import { useRequested } from "@/lib/use-requested";
import { controlsSettings } from "./controls-settings";

export function LightSwitches() {
  return (
    <section className="mt-8 md:max-w-4xl">
      <h2 className="text-title">{t({ en: "Lights", it: "Luci" })}</h2>
      <ul className="mt-3">
        {controlsSettings.lights.map((light) => (
          <li key={light.entityId}>
            <LightSwitch {...light} />
          </li>
        ))}
      </ul>
    </section>
  );
}

function LightSwitch({ label, entityId }: { label: string; entityId: string }) {
  const { available, on, turn } = useLight(entityId);

  return (
    <label className="-mx-3 flex min-h-16 items-center gap-4 rounded-xl px-3 py-3 text-row has-enabled:cursor-pointer has-enabled:hover:bg-raised/60">
      <span className="min-w-0 flex-1">
        <span className={`block ${available ? "" : "text-ink/60"}`}>{label}</span>
        {!available && (
          <span className="block text-detail text-ink/60">
            {t({ en: "Unavailable", it: "Non disponibile" })}
          </span>
        )}
      </span>
      <ToggleSwitch checked={on} disabled={!available} onCheckedChange={turn} />
    </label>
  );
}

function useLight(entityId: string) {
  const light = useEntity(entityId);
  const callEntityService = useEntityService();
  const [on, turn] = useRequested(light?.state === "on", (next) =>
    callEntityService("light", next ? "turn_on" : "turn_off", entityId),
  );

  return { available: isAvailable(light), on, turn };
}
