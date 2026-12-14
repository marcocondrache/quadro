import { Card } from "@/components/card";
import { heatingSettings } from "@/features/heating/heating-settings";

const { from, until } = heatingSettings.tankHours;

/** The heat pump's own timer, which quadro only guesses and can't switch. */
export function HotWaterCard() {
  return (
    <Card>
      <h2 className="text-row">Acqua calda</h2>
      <p className="text-detail">
        Ogni giorno dalle {from} alle {until}
      </p>
      <p className="text-detail text-ink-muted">Orario stimato dai consumi</p>
    </Card>
  );
}
