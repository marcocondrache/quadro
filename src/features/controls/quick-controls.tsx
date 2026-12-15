import { t } from "@/lib/i18n";
import { BlindControl } from "./blind-control";
import { ControlBar } from "@/components/control-bar";
import { LightsOffControl } from "./lights-off-control";
import { PedestrianGateControl } from "./pedestrian-gate-control";
import { RobotControl } from "./robot-control";

/** The icons under the house of the overview. */
export function QuickControls() {
  return (
    <ControlBar label={t({ en: "Quick controls", it: "Comandi rapidi" })} iconsOnly>
      <PedestrianGateControl />
      <LightsOffControl />
      <BlindControl />
      <RobotControl />
    </ControlBar>
  );
}
