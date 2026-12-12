import { LightbulbIcon } from "@phosphor-icons/react";
import { useEntityService, useHassValue } from "@/lib/hass/hooks";
import { ControlButton } from "./control-bar";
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
      label="Luci"
      detail={litLabel(lit)}
      active={lit > 0}
      disabled={lit === 0}
      onClick={() => void callEntityService("light", "turn_off", lights)}
    />
  );
}

function litLabel(lit: number): string {
  if (lit === 0) {
    return "Spente";
  }
  return lit === 1 ? "1 accesa" : `${lit} accese`;
}
