import { heatingSettings } from "@/features/heating/heating-settings";
import { formatDecimal } from "@/lib/format";
import { t } from "@/lib/i18n";
import { PlantCard } from "./plant-card";

const { curve, compressorWatts, tankHours } = heatingSettings;

/** What the heating page assumes, to check against the menu of the heat pump. */
export function HeatPumpCard() {
  return (
    <PlantCard
      name={t({ en: "Heat pump", it: "Pompa di calore" })}
      readings={[
        {
          label: t({ en: "Heating curve (CP230)", it: "Curva climatica (CP230)" }),
          value: formatDecimal(curve.slope),
        },
        { label: t({ en: "Maximum (CP000)", it: "Massimo (CP000)" }), value: `${curve.maximum}°` },
        {
          label: t({ en: "Compressor on above", it: "Compressore acceso oltre" }),
          value: `${compressorWatts} W`,
        },
        {
          label: t({ en: "Hot water", it: "Acqua calda" }),
          value: `${tankHours.from}–${tankHours.until}`,
          note: t({ en: "estimated", it: "stimato" }),
        },
      ]}
    />
  );
}
