import { Section } from "@/components/section";
import { Segmented } from "@/components/segmented";
import { isAvailable, useHassValue } from "@/lib/hass/hooks";
import { t } from "@/lib/i18n";
import { cleaningSettings } from "./cleaning-settings";
import { RobotChoiceRow, useRobotChoice } from "./robot-choice";

const { program, modes } = cleaningSettings;

/** How the next cleaning goes. During one the robot lets little of it change, or nothing. */
export function Program() {
  const { options, value, choose } = useRobotChoice(program);
  const adjustable = useHassValue(({ states }) =>
    [program, ...modes].some(({ entityId }) => isAvailable(states[entityId])),
  );

  if (!adjustable) {
    return null;
  }

  return (
    <Section
      title={program.label}
      detail={
        options.length > 0 && value !== "off"
          ? t({
              en: "The robot sets suction and water by itself",
              it: "Il robot regola da solo potenza e acqua",
            })
          : undefined
      }
    >
      {options.length > 0 && (
        <Segmented
          label={program.label}
          options={options}
          value={value}
          onChange={choose}
          className="mt-4"
        />
      )}
      <ul className="mt-2">
        {modes.map((mode) => (
          <RobotChoiceRow key={mode.entityId} choice={mode} />
        ))}
      </ul>
    </Section>
  );
}
