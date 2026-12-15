import { useEntityService, useHassValue } from "@/lib/hass/hooks";
import { t } from "@/lib/i18n";
import { hasJob, isAtStation, robotId, type RobotPhase, robotPhase } from "./robot";

type ActionId = "start" | "resume" | "pause" | "return";

export interface RobotAction {
  id: ActionId;
  label: string;
  run: () => Promise<boolean>;
}

const actionsByPhase: Record<RobotPhase, ActionId[]> = {
  docked: ["start"],
  idle: ["start", "return"],
  returning: ["start"],
  cleaning: ["pause", "return"],
  paused: ["resume", "return"],
  error: ["return"],
};

/**
 * What can be asked of the robot now, nothing while it doesn't answer. It starts with `rooms`, or
 * with the whole floor when there are none.
 */
export function useRobotActions(rooms: readonly number[] = []): RobotAction[] {
  const callEntityService = useEntityService();
  const phase = useHassValue(({ states }) => robotPhase(states));
  const atStation = useHassValue(({ states }) => isAtStation(states));
  const blockedMidway = useHassValue(({ states }) => phase === "error" && hasJob(states[robotId]));

  const callVacuum = (service: string) => callEntityService("vacuum", service, robotId);
  const actions: Record<ActionId, RobotAction> = {
    start: {
      id: "start",
      label: t({ en: "Start cleaning", it: "Avvia pulizia" }),
      run: () =>
        rooms.length === 0
          ? callVacuum("start")
          : callEntityService("dreame_vacuum", "vacuum_clean_segment", robotId, {
              segments: rooms,
            }),
    },
    resume: {
      id: "resume",
      label: t({ en: "Resume", it: "Riprendi" }),
      run: () => callVacuum("start"),
    },
    pause: {
      id: "pause",
      label: t({ en: "Pause", it: "Pausa" }),
      run: () => callVacuum("pause"),
    },
    return: {
      id: "return",
      // Already there, the same command gives up the rest of the cleaning.
      label: atStation
        ? t({ en: "End cleaning", it: "Termina pulizia" })
        : t({ en: "Return to dock", it: "Torna alla base" }),
      run: () => callVacuum("return_to_base"),
    },
  };

  if (phase === undefined) {
    return [];
  }
  return actionsByPhase[blockedMidway ? "paused" : phase].map((id) => actions[id]);
}
