import { Card } from "@/components/card";
import { heatingSettings } from "@/features/heating/heating-settings";
import { t } from "@/lib/i18n";

const { from, until } = heatingSettings.tankHours;

/** The heat pump's own timer, which quadro only guesses and can't switch. */
export function HotWaterCard() {
  return (
    <Card>
      <h2 className="text-row">{t({ en: "Hot water", it: "Acqua calda" })}</h2>
      <p className="text-detail">
        {t({
          en: `Every day from ${from} to ${until}`,
          it: `Ogni giorno dalle ${from} alle ${until}`,
        })}
      </p>
      <p className="text-detail text-ink-muted">
        {t({ en: "Hours estimated from consumption", it: "Orario stimato dai consumi" })}
      </p>
    </Card>
  );
}
