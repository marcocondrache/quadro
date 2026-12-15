import { BroomIcon } from "@phosphor-icons/react";
import { robotLabel, robotPhase } from "@/features/cleaning/robot";
import { useEntityService, useHassValue } from "@/lib/hass/hooks";
import { t } from "@/lib/i18n";
import { ControlButton } from "@/components/control-bar";
import { controlsSettings } from "./controls-settings";

const { robot: entityId } = controlsSettings;

/** Starts cleaning, or sends the robot back to its base while it cleans. */
export function RobotControl() {
  const phase = useHassValue(({ states }) => robotPhase(states));
  const label = useHassValue(({ states }) => robotLabel(states));
  const callEntityService = useEntityService();
  const cleaning = phase === "cleaning";

  return (
    <ControlButton
      icon={BroomIcon}
      label="Robot"
      detail={label ?? t({ en: "Unavailable", it: "Non disponibile" })}
      active={cleaning || phase === "returning"}
      disabled={phase === undefined}
      onClick={() =>
        void callEntityService("vacuum", cleaning ? "return_to_base" : "start", entityId)
      }
    />
  );
}
