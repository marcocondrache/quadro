import { BroomIcon } from "@phosphor-icons/react";
import { stateLabels } from "@/features/cleaning/robot-labels";
import { isAvailable, useEntity, useEntityService } from "@/lib/hass/hooks";
import { t } from "@/lib/i18n";
import { ControlButton } from "@/components/control-bar";
import { controlsSettings } from "./controls-settings";

const { robot: entityId } = controlsSettings;

/** Starts cleaning, or sends the robot back to its base while it cleans. */
export function RobotControl() {
  const robot = useEntity(entityId);
  const callEntityService = useEntityService();
  const cleaning = robot?.state === "cleaning";

  return (
    <ControlButton
      icon={BroomIcon}
      label="Robot"
      detail={stateLabels[robot?.state ?? ""] ?? t({ en: "Unavailable", it: "Non disponibile" })}
      active={cleaning || robot?.state === "returning"}
      disabled={!isAvailable(robot)}
      onClick={() =>
        void callEntityService("vacuum", cleaning ? "return_to_base" : "start", entityId)
      }
    />
  );
}
