import { Section } from "@/components/section";
import { SwitchRow } from "@/components/switch-row";
import { isAvailable, useEntity, useEntityService } from "@/lib/hass/hooks";
import { t } from "@/lib/i18n";
import { useRequested } from "@/lib/use-requested";
import { controlsSettings } from "./controls-settings";

export function LightSwitches() {
  return (
    <Section title={t({ en: "Lights", it: "Luci" })} className="mt-8">
      <ul className="mt-1">
        {controlsSettings.lights.map((light) => (
          <li key={light.entityId}>
            <LightSwitch {...light} />
          </li>
        ))}
      </ul>
    </Section>
  );
}

function LightSwitch({ label, entityId }: { label: string; entityId: string }) {
  const { available, on, turn } = useLight(entityId);

  return (
    <SwitchRow
      title={label}
      detail={available ? undefined : t({ en: "Unavailable", it: "Non disponibile" })}
      checked={on}
      disabled={!available}
      onCheckedChange={turn}
    />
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
