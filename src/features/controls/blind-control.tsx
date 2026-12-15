import type { HassEntity } from "home-assistant-js-websocket";
import { isAvailable, useEntity, useEntityService } from "@/lib/hass/hooks";
import { t } from "@/lib/i18n";
import { BlindIcon } from "./blind-icon";
import { ControlButton } from "@/components/control-bar";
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
      label={t({ en: "Blind", it: "Veneziana" })}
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
      return t({ en: "Opening", it: "Si apre" });
    case "closing":
      return t({ en: "Closing", it: "Si chiude" });
    case "closed":
      return t({ en: "Closed", it: "Chiusa" });
    case "open":
      return typeof position === "number" && position < 100
        ? t({ en: `Open ${position}%`, it: `Aperta ${position}%` })
        : t({ en: "Open", it: "Aperta" });
    default:
      return t({ en: "Unavailable", it: "Non disponibile" });
  }
}
