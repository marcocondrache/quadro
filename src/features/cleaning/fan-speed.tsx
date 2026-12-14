import { Section } from "@/components/section";
import { Segmented } from "@/components/segmented";
import { isAvailable, useHassValue } from "@/lib/hass/hooks";
import { t } from "@/lib/i18n";
import { useRequested } from "@/lib/use-requested";
import { cleaningSettings } from "./cleaning-settings";
import { robotId, useRobotService } from "./robot";

export function FanSpeed() {
  const available = useHassValue(({ states }) => isAvailable(states[robotId]));
  const speeds: unknown = useHassValue(({ states }) => states[robotId]?.attributes.fan_speed_list);
  const { speed, choose } = useFanSpeed();

  if (!available || !Array.isArray(speeds) || speeds.length === 0) {
    return null;
  }

  const title = t({ en: "Suction", it: "Potenza" });
  const options = speeds.map((value: string) => ({
    value,
    label: cleaningSettings.fanSpeedLabels[value.toLowerCase()] ?? value,
  }));

  return (
    <Section title={title} className="mt-8">
      <Segmented label={title} options={options} value={speed} onChange={choose} className="mt-4" />
    </Section>
  );
}

function useFanSpeed() {
  const reported = useHassValue(({ states }) => states[robotId]?.attributes.fan_speed);
  const callRobot = useRobotService();
  const [speed, choose] = useRequested(typeof reported === "string" ? reported : "", (next) =>
    callRobot("set_fan_speed", { fan_speed: next }),
  );

  return { speed, choose };
}
