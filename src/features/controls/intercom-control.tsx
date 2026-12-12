import { VideoCameraIcon } from "@phosphor-icons/react";
import { isAvailable, useEntity, useHassActions } from "@/lib/hass/hooks";
import { ControlButton } from "./control-bar";
import { controlsSettings } from "./controls-settings";

const { camera, doorbell } = controlsSettings.intercom;

/** Opens the live video of the intercom. */
export function IntercomControl() {
  const { openMoreInfo } = useHassActions();
  const available = isAvailable(useEntity(camera));
  const ringing = useEntity(doorbell)?.state === "on";

  return (
    <ControlButton
      icon={VideoCameraIcon}
      label="Citofono"
      detail={ringing ? "Suonano" : "Guarda"}
      active={ringing}
      disabled={!available}
      onClick={() => openMoreInfo(camera)}
    />
  );
}
