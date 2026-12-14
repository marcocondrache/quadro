import { t } from "@/lib/i18n";
import { isCompressorRunning, type HeatPumpActivity } from "./heat-pump";

/** The heat pump as a whole. */
export const statusLabels: Record<HeatPumpActivity, string> = {
  floor: t({ en: "Running", it: "In funzione" }),
  tank: t({ en: "Running", it: "In funzione" }),
  circulation: t({ en: "Circulating", it: "In circolazione" }),
  idle: t({ en: "Idle", it: "Ferma" }),
};

/** Where the indoor unit sends the heat, or the water without it. */
export const indoorLabels: Record<HeatPumpActivity, string> = {
  floor: t({ en: "Floor", it: "Pavimento" }),
  tank: t({ en: "Hot water", it: "Acqua calda" }),
  circulation: t({ en: "Circulation", it: "Circolazione" }),
  idle: t({ en: "Standby", it: "In attesa" }),
};

export function outdoorLabel(activity: HeatPumpActivity): string {
  return isCompressorRunning(activity) ? statusLabels.floor : statusLabels.idle;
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
