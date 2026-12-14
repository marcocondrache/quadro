import { heatingSettings } from "@/features/heating/heating-settings";
import { formatDecimal } from "@/lib/format";
import { PlantCard } from "./plant-card";

const { curve, compressorWatts, tankHours } = heatingSettings;

/** What the heating page assumes, to check against the menu of the heat pump. */
export function HeatPumpCard() {
  return (
    <PlantCard
      name="Pompa di calore"
      readings={[
        { label: "Curva climatica (CP230)", value: formatDecimal(curve.slope) },
        { label: "Massimo (CP000)", value: `${curve.maximum}°` },
        { label: "Compressore acceso oltre", value: `${compressorWatts} W` },
        { label: "Acqua calda", value: `${tankHours.from}–${tankHours.until}`, note: "stimato" },
      ]}
    />
  );
}
