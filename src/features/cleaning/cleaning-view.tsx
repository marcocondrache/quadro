import { useState } from "react";
import { Segmented } from "@/components/segmented";
import { t } from "@/lib/i18n";
import { CleaningLinks } from "./cleaning-links";
import { CleaningPanel } from "./cleaning-panel";
import { cleaningSettings } from "./cleaning-settings";
import { FloorMap } from "./floor-map";
import { useFloors, useRobotFloor } from "./rooms";

/**
 * The map of a floor and what to do with it, side by side where there is room. Elsewhere the map
 * takes what the rest leaves of the screen, and the panel stays in reach when that is too little.
 */
export function CleaningView() {
  const floors = useFloors();
  const robotFloor = useRobotFloor();
  /** Looking at a floor doesn't move the robot there. */
  const [viewed, setViewed] = useState<string>();
  const floorId = viewed ?? robotFloor;
  const floor = floors.find(({ id }) => id === floorId) ?? floors[0] ?? cleaningSettings.floors[0];

  return (
    <div className="mt-3 gap-x-10 [--plan-height:clamp(27.5rem,calc(100svh-19.25rem-env(safe-area-inset-top)-env(safe-area-inset-bottom)),36rem)] @2xl:grid @2xl:grid-cols-[minmax(0,1fr)_22rem] md:mt-5 md:[--plan-height:clamp(27.5rem,calc(100svh-27.75rem),42rem)] @2xl:[--plan-height:clamp(24rem,calc(100svh-19rem),42rem)]">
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
        <div className="py-3 md:py-5">
          <FloorMap key={floor.id} floor={floor} />
        </div>
      </div>
      {/* Without a box of its own in one column, where it would hold the panel back from the map. */}
      <div className="contents min-w-0 @2xl:block">
        <div className="sticky bottom-[max(0.5rem,env(safe-area-inset-bottom))] z-10 md:bottom-4 @2xl:static">
          <CleaningPanel floor={floor} />
        </div>
        <CleaningLinks />
      </div>
    </div>
  );
}
