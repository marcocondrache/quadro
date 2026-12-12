import { BroomIcon } from "@phosphor-icons/react";
import { isAvailable, useEntity, useEntityService } from "@/lib/hass/hooks";
import { ControlButton } from "./control-bar";
import { controlsSettings } from "./controls-settings";

const { robot: entityId } = controlsSettings;

const stateLabels: Record<string, string | undefined> = {
  docked: "Alla base",
  cleaning: "Pulisce",
  returning: "Rientra",
  paused: "In pausa",
  idle: "Fermo",
  error: "Errore",
};

/** Starts cleaning, or sends the robot back to its base while it cleans. */
export function RobotControl() {
  const robot = useEntity(entityId);
  const callEntityService = useEntityService();
  const cleaning = robot?.state === "cleaning";

  return (
    <ControlButton
      icon={BroomIcon}
      label="Robot"
      detail={stateLabels[robot?.state ?? ""] ?? "Non disponibile"}
      active={cleaning || robot?.state === "returning"}
      disabled={!isAvailable(robot)}
      onClick={() =>
        void callEntityService("vacuum", cleaning ? "return_to_base" : "start", entityId)
      }
    />
  );
}
