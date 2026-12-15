import { LightbulbIcon } from "@phosphor-icons/react";
import { useEntityService, useHassValue } from "@/lib/hass/hooks";
import { t } from "@/lib/i18n";
import { ControlButton } from "@/components/control-bar";
import { controlsSettings } from "./controls-settings";

const lights = controlsSettings.lights.map(({ entityId }) => entityId);

/** Only turns the lights off: turning them all on would wake up who sleeps. */
export function LightsOffControl() {
  const callEntityService = useEntityService();
  const lit = useHassValue(
    ({ states }) => lights.filter((entityId) => states[entityId]?.state === "on").length,
  );

  return (
    <ControlButton
      icon={LightbulbIcon}
      label={t({ en: "Lights", it: "Luci" })}
      detail={litLabel(lit)}
      active={lit > 0}
      disabled={lit === 0}
      onClick={() => void callEntityService("light", "turn_off", lights)}
    />
  );
}

function litLabel(lit: number): string {
  if (lit === 0) {
    return t({ en: "Off", it: "Spente" });
  }
  return lit === 1
    ? t({ en: "1 on", it: "1 accesa" })
    : t({ en: `${lit} on`, it: `${lit} accese` });
}
