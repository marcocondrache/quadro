import { useState } from "react";
import { Card } from "@/components/card";
import { Segmented } from "@/components/segmented";
import { t } from "@/lib/i18n";
import { heatingSettings } from "./heating-settings";
import { ZoneControls } from "./zone-controls";

const { zones } = heatingSettings.entities;
const options = zones.map(({ entityId, label }) => ({ value: entityId, label }));

export function ZonePanel() {
  const [selected, setSelected] = useState(zones[0].entityId);

  return (
    <div className="mt-8 md:max-w-md">
      <Card label={t({ en: "Zones", it: "Zone" })}>
        <Segmented
          label={t({ en: "Zone", it: "Zona" })}
          options={options}
          value={selected}
          onChange={setSelected}
        />
        {/* Every zone stays mounted, so a change still being sent survives a look at another. */}
        {zones.map(({ entityId }) => (
          <div key={entityId} hidden={entityId !== selected} className="mt-4">
            <ZoneControls entityId={entityId} />
          </div>
        ))}
      </Card>
      <p className="mt-3 text-center text-detail text-ink-muted">
        {t({
          en: "The floor takes a few hours to change temperature",
          it: "Il pavimento impiega alcune ore a cambiare temperatura",
        })}
      </p>
    </div>
  );
}
