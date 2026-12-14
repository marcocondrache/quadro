import { BlindControl } from "./blind-control";
import { ControlBar } from "./control-bar";
import { LightsOffControl } from "./lights-off-control";
import { RobotControl } from "./robot-control";

/** The controls without a place in the artwork of the house. */
export function HouseControls() {
  return (
    <ControlBar label="Comandi della casa">
      <LightsOffControl />
      <BlindControl />
      <RobotControl />
    </ControlBar>
  );
}
