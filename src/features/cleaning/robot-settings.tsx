import { BellRingingIcon } from "@phosphor-icons/react";
import { Row } from "@/components/row";
import { Section } from "@/components/section";
import { SwitchRow } from "@/components/switch-row";
import { isAvailable, useEntityService, useHassValue } from "@/lib/hass/hooks";
import { t } from "@/lib/i18n";
import { useRequested } from "@/lib/use-requested";
import { cleaningSettings } from "./cleaning-settings";
import { robotId } from "./robot";
import { RobotChoiceRow } from "./robot-choice";

const { switches, stationSwitches, stationChoices } = cleaningSettings;

/** The settings of the robot worth changing from here. The rest are in its own app. */
export function RobotSettings() {
  const available = useHassValue(({ states }) => isAvailable(states[robotId]));

  if (!available) {
    return (
      <p className="mt-8 text-center text-detail text-ink-muted md:text-left">
        {t({ en: "The robot is not responding", it: "Il robot non risponde" })}
      </p>
    );
  }

  return (
    <div className="mt-6 grid gap-x-12 gap-y-8 @2xl:grid-cols-2">
      <Section title="Robot">
        <ul className="mt-1">
          {switches.map((setting) => (
            <RobotSwitch key={setting.entityId} {...setting} />
          ))}
          <li>
            <FindRobot />
          </li>
        </ul>
      </Section>
      <Section title={t({ en: "Station", it: "Stazione" })}>
        <ul className="mt-1">
          {stationSwitches.map((setting) => (
            <RobotSwitch key={setting.entityId} {...setting} />
          ))}
          {stationChoices.map((choice) => (
            <RobotChoiceRow key={choice.entityId} choice={choice} />
          ))}
        </ul>
      </Section>
    </div>
  );
}

interface RobotSwitchProps {
  label: string;
  detail?: string;
  entityId: string;
}

function RobotSwitch({ label, detail, entityId }: RobotSwitchProps) {
  const callEntityService = useEntityService();
  const available = useHassValue(({ states }) => isAvailable(states[entityId]));
  const reported = useHassValue(({ states }) => states[entityId]?.state === "on");
  const [on, turn] = useRequested(reported, (next) =>
    callEntityService("switch", next ? "turn_on" : "turn_off", entityId),
  );

  if (!available) {
    return null;
  }

  return (
    <li>
      <SwitchRow title={label} detail={detail} checked={on} onCheckedChange={turn} />
    </li>
  );
}

function FindRobot() {
  const callEntityService = useEntityService();

  return (
    <Row
      onClick={() => void callEntityService("vacuum", "locate", robotId)}
      title={t({ en: "Find the robot", it: "Trova il robot" })}
      detail={t({ en: "It answers with its voice", it: "Risponde a voce" })}
      trailing={
        <BellRingingIcon weight="fill" className="size-6 text-ink-muted" aria-hidden="true" />
      }
      className="-mx-3 min-h-16 w-[calc(100%+1.5rem)] px-3 py-3"
    />
  );
}
