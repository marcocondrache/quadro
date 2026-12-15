import { Dropdown } from "@/components/dropdown";
import { isAvailable, useEntityService, useHassValue } from "@/lib/hass/hooks";
import { useRequested } from "@/lib/use-requested";
import type { RobotChoice } from "./cleaning-settings";

const noOptions: string[] = [];

/** Its options are empty while the robot doesn't let it change. */
export function useRobotChoice({ entityId, options: labels }: RobotChoice) {
  const callEntityService = useEntityService();
  const reported = useHassValue(({ states }) => states[entityId]?.state ?? "");
  const offered = useHassValue(({ states }) => {
    const choice = states[entityId];
    const options: unknown = isAvailable(choice) ? choice.attributes.options : undefined;
    return Array.isArray(options) ? (options as string[]) : noOptions;
  });
  const [value, choose] = useRequested(reported, (option) =>
    callEntityService("select", "select_option", entityId, { option }),
  );

  return {
    options: offered.map((option) => ({ value: option, label: labels[option] ?? option })),
    value,
    choose,
  };
}

/** A setting among a few options, left out while it can't change. */
export function RobotChoiceRow({ choice }: { choice: RobotChoice }) {
  const { options, value, choose } = useRobotChoice(choice);

  if (options.length === 0) {
    return null;
  }

  return (
    <li className="flex min-h-16 items-center justify-between gap-4 py-2 text-row">
      <span>{choice.label}</span>
      <Dropdown label={choice.label} options={options} value={value} onChange={choose} />
    </li>
  );
}
