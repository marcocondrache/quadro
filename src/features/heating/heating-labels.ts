import { isCompressorRunning, type HeatPumpActivity } from "./heat-pump";

/** The heat pump as a whole. */
export const statusLabels: Record<HeatPumpActivity, string> = {
  floor: "In funzione",
  tank: "In funzione",
  circulation: "In circolazione",
  idle: "Ferma",
};

/** Where the indoor unit sends the heat, or the water without it. */
export const indoorLabels: Record<HeatPumpActivity, string> = {
  floor: "Pavimento",
  tank: "Acqua calda",
  circulation: "Circolazione",
  idle: "In attesa",
};

export function outdoorLabel(activity: HeatPumpActivity): string {
  return isCompressorRunning(activity) ? "In funzione" : "Ferma";
}

/** Home Assistant's own presets. A preset the integration adds keeps its name. */
const presetLabels: Record<string, string | undefined> = {
  none: "Nessuno",
  eco: "Eco",
  away: "Assente",
  boost: "Boost",
  comfort: "Comfort",
  home: "In casa",
  sleep: "Notte",
  activity: "Attività",
};

export function presetLabel(preset: string): string {
  return presetLabels[preset] ?? preset;
}
