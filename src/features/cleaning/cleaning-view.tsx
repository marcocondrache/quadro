import { useState } from "react";
import { Segmented } from "@/components/segmented";
import { t } from "@/lib/i18n";
import { CleaningLinks } from "./cleaning-links";
import { CleaningPanel } from "./cleaning-panel";
import { cleaningSettings } from "./cleaning-settings";
import { FloorMap } from "./floor-map";
import { useFloors, useRobotFloor } from "./rooms";

/** The map of a floor and what to do with it, side by side where there is room. */
export function CleaningView() {
  const floors = useFloors();
  const robotFloor = useRobotFloor();
  /** Looking at a floor doesn't move the robot there. */
  const [viewed, setViewed] = useState<string>();
  const floorId = viewed ?? robotFloor;
  const floor = floors.find(({ id }) => id === floorId) ?? floors[0] ?? cleaningSettings.floors[0];

  return (
    <div className="mt-5 grid gap-x-10 [--plan-height:clamp(16rem,calc(100svh-25.5rem-env(safe-area-inset-top)-env(safe-area-inset-bottom)),36rem)] @2xl:grid-cols-[minmax(0,1fr)_22rem] md:[--plan-height:clamp(24rem,calc(100svh-19rem),42rem)]">
      <div className="min-w-0">
        {floors.length > 1 && (
          <Segmented
            label={t({ en: "Floor", it: "Piano" })}
            options={floors.map(({ id, label }) => ({ value: id, label }))}
            value={floor.id}
            onChange={setViewed}
            className="-mx-3 md:mx-0"
          />
        )}
        <div className="py-5">
          <FloorMap key={floor.id} floor={floor} />
        </div>
      </div>
      <div className="min-w-0">
        <CleaningPanel floor={floor} />
        <CleaningLinks />
      </div>
    </div>
  );
}
