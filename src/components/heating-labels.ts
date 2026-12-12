import { isCompressorRunning, type HeatPumpActivity } from "@/lib/hass/heating";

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
