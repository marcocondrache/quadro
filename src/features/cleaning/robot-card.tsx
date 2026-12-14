import { Card, CardAction, CardActions } from "@/components/card";
import { isAvailable, useEntity, useHassValue } from "@/lib/hass/hooks";
import { t } from "@/lib/i18n";
import { cleaningMetrics, errorText, robotId, useRobotService } from "./robot";
import { stateLabels } from "./robot-labels";
import { roomSelection } from "./room-selection";

type RobotAction = "start" | "resume" | "pause" | "return";

const actionLabels: Record<RobotAction, string> = {
  start: t({ en: "Start cleaning", it: "Avvia pulizia" }),
  resume: t({ en: "Resume", it: "Riprendi" }),
  pause: t({ en: "Pause", it: "Pausa" }),
  return: t({ en: "Return to dock", it: "Torna alla base" }),
};

const actionsByState: Record<string, RobotAction[] | undefined> = {
  docked: ["start"],
  idle: ["start", "return"],
  returning: ["start"],
  cleaning: ["pause", "return"],
  paused: ["resume", "return"],
  error: ["return"],
};

const workingStates = new Set(["cleaning", "paused", "error"]);

interface RobotCardProps {
  /** Leaves the card out while the robot is docked, idle, returning or unavailable. */
  onlyWhileWorking?: boolean;
  className?: string;
}

/** What the robot is doing, and what can be asked of it. */
export function RobotCard({ onlyWhileWorking = false, className }: RobotCardProps) {
  const robot = useEntity(robotId);
  const state = robot?.state ?? "";

  if (onlyWhileWorking && !workingStates.has(state)) {
    return null;
  }

  const actions = isAvailable(robot) ? actionsByState[state] : undefined;

  return (
    <Card
      label="Robot"
      className={className}
      actions={actions && <RobotActions actions={actions} />}
    >
      <h2 className="text-row">
        Robot{" "}
        <span className="text-ink-muted">
          · {stateLabels[state] ?? t({ en: "Unavailable", it: "Non disponibile" })}
        </span>
      </h2>
      {(state === "cleaning" || state === "paused") && <CleaningMetrics />}
      {state === "error" && <RobotError />}
    </Card>
  );
}

function CleaningMetrics() {
  const metrics = useHassValue(({ states }) => cleaningMetrics(states));

  return metrics === "" ? null : <p className="mt-1 text-detail text-ink-muted">{metrics}</p>;
}

function RobotError() {
  const text = useHassValue(({ states }) => errorText(states));

  return text === undefined ? null : <p className="mt-1 text-detail text-danger">{text}</p>;
}

function RobotActions({ actions }: { actions: RobotAction[] }) {
  const run = useRobotActions();

  return (
    <CardActions>
      {actions.map((action) => (
        <CardAction key={action} onClick={() => void run[action]()}>
          {actionLabels[action]}
        </CardAction>
      ))}
    </CardActions>
  );
}

function useRobotActions(): Record<RobotAction, () => Promise<boolean>> {
  const callRobot = useRobotService();

  return {
    start: () => {
      const rooms = roomSelection.read();
      return rooms.length === 0
        ? callRobot("start")
        : callRobot("clean_area", { cleaning_area_id: rooms });
    },
    resume: () => callRobot("start"),
    pause: () => callRobot("pause"),
    return: () => callRobot("return_to_base"),
  };
}
