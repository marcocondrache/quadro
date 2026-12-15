import { Bar } from "@/components/bar";
import { Card, CardAction, CardActions } from "@/components/card";
import { formatMinutes, joinDetails } from "@/lib/format";
import { useEntityService, useHassValue } from "@/lib/hass/hooks";
import { t } from "@/lib/i18n";
import { cleaningSettings } from "./cleaning-settings";
import {
  cleaningMetrics,
  formatPercent,
  hasJob,
  isAtStation,
  readNumber,
  robotActivity,
  robotId,
  robotLabel,
  type RobotPhase,
  robotPhase,
  robotProblems,
} from "./robot";
import { useChosenRooms } from "./rooms";

type RobotAction = "start" | "resume" | "pause" | "return";

const actionsByPhase: Record<RobotPhase, RobotAction[]> = {
  docked: ["start"],
  idle: ["start", "return"],
  returning: ["start"],
  cleaning: ["pause", "return"],
  paused: ["resume", "return"],
  error: ["return"],
};

interface RobotCardProps {
  /** Leaves the card out while the robot is docked, idle, returning or unavailable. */
  onlyWhileWorking?: boolean;
  className?: string;
}

/** What the robot is doing, what it needs, and what can be asked of it. */
export function RobotCard({ onlyWhileWorking = false, className }: RobotCardProps) {
  const phase = useHassValue(({ states }) => robotPhase(states));
  const label = useHassValue(({ states }) => robotLabel(states));
  const working = phase === "cleaning" || phase === "paused";

  if (onlyWhileWorking && !working && phase !== "error") {
    return null;
  }

  return (
    <Card label="Robot" className={className} actions={phase && <RobotActions phase={phase} />}>
      <h2 className="text-row">
        Robot{" "}
        <span className="text-ink-muted">
          · {label ?? t({ en: "Unavailable", it: "Non disponibile" })}
        </span>
      </h2>
      {working ? <CleaningProgress /> : <DryingProgress />}
      <RobotProblems />
    </Card>
  );
}

function CleaningProgress() {
  const metrics = useHassValue(({ states }) => cleaningMetrics(states));
  const percent = useHassValue(({ states }) =>
    readNumber(states, cleaningSettings.cleaningProgress),
  );

  return (
    <Progress
      label={t({ en: "Cleaned", it: "Pulito" })}
      detail={metrics === "" ? undefined : metrics}
      percent={percent}
    />
  );
}

function DryingProgress() {
  const drying = useHassValue(({ states }) => robotActivity(states) === "drying");
  const percent = useHassValue(({ states }) => readNumber(states, cleaningSettings.dryingProgress));
  const minutesLeft = useHassValue(({ states }) =>
    readNumber(states, cleaningSettings.dryingMinutesLeft),
  );

  if (!drying) {
    return null;
  }

  return (
    <Progress
      label={t({ en: "Dried", it: "Asciugato" })}
      detail={
        minutesLeft === undefined
          ? undefined
          : t({
              en: `${formatMinutes(minutesLeft)} left`,
              it: `Ancora ${formatMinutes(minutesLeft)}`,
            })
      }
      percent={percent}
    />
  );
}

interface ProgressProps {
  label: string;
  detail: string | undefined;
  percent: number | undefined;
}

function Progress({ label, detail, percent }: ProgressProps) {
  return (
    <>
      <p className="mt-1 text-detail text-ink-muted tabular-nums">
        {joinDetails(detail, percent === undefined ? undefined : formatPercent(percent))}
      </p>
      {percent !== undefined && (
        <Bar
          aria-label={label}
          value={percent}
          max={100}
          tone="ink"
          className="mt-3 mb-1 h-1 rounded-full bg-elevated"
        />
      )}
    </>
  );
}

function RobotProblems() {
  const problems = useHassValue(({ states }) => robotProblems(states));

  return problems === "" ? null : (
    <p className="mt-1 text-detail whitespace-pre-line text-danger">{problems}</p>
  );
}

function RobotActions({ phase }: { phase: RobotPhase }) {
  const atStation = useHassValue(({ states }) => isAtStation(states));
  const blockedMidway = useHassValue(({ states }) => phase === "error" && hasJob(states[robotId]));
  const { chosen } = useChosenRooms();
  const run = useRobotActions();

  const labels: Record<RobotAction, string> = {
    start: startLabel(chosen.length),
    resume: t({ en: "Resume", it: "Riprendi" }),
    pause: t({ en: "Pause", it: "Pausa" }),
    // Already there, the same command gives up the rest of the cleaning.
    return: atStation
      ? t({ en: "End cleaning", it: "Termina pulizia" })
      : t({ en: "Return to dock", it: "Torna alla base" }),
  };
  const actions = blockedMidway ? actionsByPhase.paused : actionsByPhase[phase];

  return (
    <CardActions>
      {actions.map((action) => (
        <CardAction key={action} onClick={() => void run[action]()}>
          {labels[action]}
        </CardAction>
      ))}
    </CardActions>
  );
}

function startLabel(rooms: number): string {
  if (rooms === 0) {
    return t({ en: "Start cleaning", it: "Avvia pulizia" });
  }
  return rooms === 1
    ? t({ en: "Clean 1 room", it: "Pulisci 1 stanza" })
    : t({ en: `Clean ${rooms} rooms`, it: `Pulisci ${rooms} stanze` });
}

function useRobotActions(): Record<RobotAction, () => Promise<unknown>> {
  const callEntityService = useEntityService();
  const { chosen, clear } = useChosenRooms();

  const callVacuum = (service: string) => callEntityService("vacuum", service, robotId);
  const cleanRooms = async () => {
    const segments = { segments: chosen };
    if (await callEntityService("dreame_vacuum", "vacuum_clean_segment", robotId, segments)) {
      clear();
    }
  };

  return {
    start: () => (chosen.length === 0 ? callVacuum("start") : cleanRooms()),
    resume: () => callVacuum("start"),
    pause: () => callVacuum("pause"),
    return: () => callVacuum("return_to_base"),
  };
}
