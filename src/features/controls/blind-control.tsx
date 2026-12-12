import type { HassEntity } from "home-assistant-js-websocket";
import { isAvailable, useEntity, useEntityService } from "@/lib/hass/hooks";
import { BlindIcon } from "./blind-icon";
import { ControlButton } from "./control-bar";
import { controlsSettings } from "./controls-settings";

const { blind: entityId } = controlsSettings;

/** Opens or closes the blind, or stops it while it moves. */
export function BlindControl() {
  const blind = useEntity(entityId);
  const callEntityService = useEntityService();
  const moving = blind?.state === "opening" || blind?.state === "closing";

  return (
    <ControlButton
      icon={BlindIcon}
      label="Veneziana"
      detail={blindLabel(blind)}
      active={moving}
      disabled={!isAvailable(blind)}
      onClick={() => void callEntityService("cover", nextService(blind?.state), entityId)}
    />
  );
}

function nextService(state: string | undefined): string {
  switch (state) {
    case "opening":
    case "closing":
      return "stop_cover";
    case "closed":
      return "open_cover";
    default:
      return "close_cover";
  }
}

function blindLabel(blind: HassEntity | undefined): string {
  const position: unknown = blind?.attributes.current_position;

  switch (blind?.state) {
    case "opening":
      return "Si apre";
    case "closing":
      return "Si chiude";
    case "closed":
      return "Chiusa";
    case "open":
      return typeof position === "number" && position < 100 ? `Aperta ${position}%` : "Aperta";
    default:
      return "Non disponibile";
  }
}
