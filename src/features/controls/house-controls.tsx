import { t } from "@/lib/i18n";
import { BlindControl } from "./blind-control";
import { ControlBar } from "@/components/control-bar";
import { LightsOffControl } from "./lights-off-control";
import { RobotControl } from "./robot-control";

/** The controls without a place in the artwork of the house. */
export function HouseControls() {
  return (
    <ControlBar label={t({ en: "House controls", it: "Comandi della casa" })}>
      <LightsOffControl />
      <BlindControl />
      <RobotControl />
    </ControlBar>
  );
}
