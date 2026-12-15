import type { HassEntity } from "home-assistant-js-websocket";
import { formatDegrees } from "@/lib/format";
import { isAvailable } from "@/lib/hass/hooks";
import { t } from "@/lib/i18n";
import { numberAttribute } from "./climate";
import type { HeatPumpActivity } from "./heat-pump";

/** Whether the heat pump works, where there is no room for what it does. */
export const statusLabels: Record<HeatPumpActivity, string> = {
  floor: t({ en: "Running", it: "In funzione" }),
  tank: t({ en: "Running", it: "In funzione" }),
  circulation: t({ en: "Circulating", it: "In circolazione" }),
  idle: t({ en: "Idle", it: "Ferma" }),
};

/** What the heat pump does, in full. */
export const activityLabels: Record<HeatPumpActivity, string> = {
  floor: t({ en: "Heating the floor", it: "Scalda il pavimento" }),
  tank: t({ en: "Making hot water", it: "Prepara l'acqua calda" }),
  circulation: t({ en: "Circulating water", it: "Fa circolare l'acqua" }),
  idle: t({ en: "Idle", it: "Ferma" }),
};

/** The temperature a zone or a room is set to. Undefined while it is unknown. */
export function setpointLabel(climate: HassEntity | undefined): string | undefined {
  if (!isAvailable(climate)) {
    return undefined;
  }
  if (climate.state === "off") {
    return t({ en: "Off", it: "Spento" });
  }
  const target = numberAttribute(climate.attributes.temperature);
  return target === undefined
    ? undefined
    : t({ en: `Set to ${formatDegrees(target)}`, it: `Impostata a ${formatDegrees(target)}` });
}

/** Home Assistant's own presets. A preset the integration adds keeps its name. */
const presetLabels: Record<string, string | undefined> = {
  none: t({ en: "None", it: "Nessuno" }),
  eco: "Eco",
  away: t({ en: "Away", it: "Assente" }),
  boost: "Boost",
  comfort: "Comfort",
  home: t({ en: "Home", it: "In casa" }),
  sleep: t({ en: "Sleep", it: "Notte" }),
  activity: t({ en: "Activity", it: "Attività" }),
};

export function presetLabel(preset: string): string {
  return presetLabels[preset] ?? preset;
}
