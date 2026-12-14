import { Card, CardAction, CardActions } from "@/components/card";
import { isAvailable, useEntity, useHassValue } from "@/lib/hass/hooks";
import { cleaningMetrics, errorText, robotId, useRobotService } from "./robot";
import { stateLabels } from "./robot-labels";
import { roomSelection } from "./room-selection";

type RobotAction = "start" | "resume" | "pause" | "return";

const actionLabels: Record<RobotAction, string> = {
  start: "Avvia pulizia",
  resume: "Riprendi",
  pause: "Pausa",
  return: "Torna alla base",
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
        Robot <span className="text-ink-muted">· {stateLabels[state] ?? "Non disponibile"}</span>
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
