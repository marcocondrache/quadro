import { useEffect, useRef, useState } from "react";
import { Section } from "@/components/section";
import { Segmented } from "@/components/segmented";
import { useEntityPicture } from "@/features/media/media-pictures";
import { t } from "@/lib/i18n";
import { cleaningSettings } from "./cleaning-settings";
import { useRobotChoice } from "./robot-choice";

const { map, floor } = cleaningSettings;

/** The floor as the robot sees it, with the path of the cleaning under way or of the last one. */
export function RobotMap() {
  const picture = useMapPicture();

  if (picture === undefined) {
    return null;
  }

  return (
    <Section title={t({ en: "Map", it: "Mappa" })}>
      <FloorPicker />
      <img
        src={picture}
        alt={t({
          en: "Map of the floor, with the robot and its path",
          it: "Mappa del piano, con il robot e il suo percorso",
        })}
        className="mt-4 aspect-4/5 w-full object-contain"
      />
    </Section>
  );
}

/** Tells the robot which floor it was carried to. Its map can't change during a cleaning. */
function FloorPicker() {
  const { options, value, choose } = useRobotChoice(floor);

  if (options.length < 2) {
    return null;
  }

  return (
    <Segmented
      label={floor.label}
      options={options}
      value={value}
      onChange={choose}
      className="mt-4"
    />
  );
}

/** The map weighs over 100 kB and is drawn again every 3 seconds during a cleaning. */
const pictureMilliseconds = 5000;

function useMapPicture(): string | undefined {
  const latest = useEntityPicture(map);
  const [shown, setShown] = useState(latest);
  const shownAt = useRef(0);

  useEffect(() => {
    if (latest === undefined) {
      return;
    }
    const wait = Math.max(0, shownAt.current + pictureMilliseconds - Date.now());
    const timer = setTimeout(() => {
      shownAt.current = Date.now();
      setShown(latest);
    }, wait);
    return () => clearTimeout(timer);
  }, [latest]);

  return shown ?? latest;
}
