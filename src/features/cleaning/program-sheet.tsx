import { ArrowRightIcon, DropIcon, type Icon, WindIcon } from "@phosphor-icons/react";
import { ChoiceTiles } from "@/components/choice-tiles";
import { LevelSlider } from "@/components/level-slider";
import { Segmented } from "@/components/segmented";
import { Sheet } from "@/components/sheet";
import { t } from "@/lib/i18n";
import { cleaningSettings, type RobotChoice } from "./cleaning-settings";
import { useRobotChoice } from "./robot-choice";

const { program, modes, levels } = cleaningSettings;

/** How the robot cleans. Load it lazily, as it brings the drawer. */
export default function ProgramSheet({ onClosed }: { onClosed: () => void }) {
  return (
    <Sheet title={t({ en: "How it cleans", it: "Come pulisce" })} onClosed={onClosed}>
      <div className="mx-auto w-full max-w-md space-y-6">
        <ProgramPicker />
        {modes.map((mode) => (
          <ModePicker key={mode.entityId} choice={mode} />
        ))}
        <div className="space-y-3 empty:hidden">
          {levels.map((level) => (
            <LevelPicker key={level.entityId} choice={level} />
          ))}
        </div>
      </div>
    </Sheet>
  );
}

function ProgramPicker() {
  const { options, value, choose } = useRobotChoice(program);

  if (options.length === 0) {
    return null;
  }

  return (
    <div>
      <Segmented label={program.label} options={options} value={value} onChange={choose} />
      <p className="mt-2 text-center text-label text-balance text-ink-muted">
        {value === "off"
          ? t({
              en: "Cleans every room as you set it here",
              it: "Pulisce ogni stanza come scegli qui",
            })
          : t({
              en: "The robot sets suction and water by itself",
              it: "Il robot regola da solo potenza e acqua",
            })}
      </p>
    </div>
  );
}

const oneAfterTheOther = [WindIcon, ArrowRightIcon, DropIcon];

const modeIcons: Record<string, Icon[] | undefined> = {
  sweeping: [WindIcon],
  mopping: [DropIcon],
  mopping_after_sweeping: oneAfterTheOther,
  mop_after_vacuum: oneAfterTheOther,
};
const together = [WindIcon, DropIcon];

function ModePicker({ choice }: { choice: RobotChoice }) {
  const { options, value, choose } = useRobotChoice(choice);

  return options.length === 0 ? null : (
    <ChoiceTiles
      label={choice.label}
      options={options.map((option) => ({ ...option, icons: modeIcons[option.value] ?? together }))}
      value={value}
      onChange={choose}
    />
  );
}

function LevelPicker({ choice }: { choice: RobotChoice }) {
  const { options, value, choose } = useRobotChoice(choice);

  return options.length < 2 ? null : (
    <LevelSlider label={choice.label} levels={options} value={value} onChange={choose} />
  );
}
