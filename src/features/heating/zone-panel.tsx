import { useState } from "react";
import { Card } from "@/components/card";
import { Segmented } from "@/components/segmented";
import { heatingSettings } from "./heating-settings";
import { ZoneControls } from "./zone-controls";

const { zones } = heatingSettings.entities;
const options = zones.map(({ entityId, label }) => ({ value: entityId, label }));

export function ZonePanel() {
  const [selected, setSelected] = useState(zones[0].entityId);

  return (
    <div className="mt-6 md:max-w-md">
      <Card label="Zone">
        <Segmented label="Zona" options={options} value={selected} onChange={setSelected} />
        {/* Every zone stays mounted, so a change still being sent survives a look at another. */}
        {zones.map(({ entityId }) => (
          <div key={entityId} hidden={entityId !== selected} className="mt-4">
            <ZoneControls entityId={entityId} />
          </div>
        ))}
      </Card>
      <p className="mt-3 text-center text-detail text-ink-muted">
        Il pavimento impiega alcune ore a cambiare temperatura
      </p>
    </div>
  );
}
