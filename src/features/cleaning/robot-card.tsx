import { Bar } from "@/components/bar";
import { Card, CardAction, CardActions } from "@/components/card";
import { formatMinutes, joinDetails } from "@/lib/format";
import { useHassValue } from "@/lib/hass/hooks";
import { t } from "@/lib/i18n";
import { cleaningSettings } from "./cleaning-settings";
import {
  cleaningMetrics,
  formatPercent,
  currentRoom,
  isAtStation,
  readNumber,
  robotActivity,
  robotLabel,
  robotPhase,
  robotProblems,
} from "./robot";
import { useRobotActions } from "./robot-actions";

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
    <Card label="Robot" className={className} actions={phase && <RobotActions />}>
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
  const detail = useHassValue(({ states }) =>
    joinDetails(
      isAtStation(states) ? undefined : currentRoom(states),
      cleaningMetrics(states) || undefined,
    ),
  );
  const percent = useHassValue(({ states }) =>
    readNumber(states, cleaningSettings.cleaningProgress),
  );

  return (
    <Progress
      label={t({ en: "Cleaned", it: "Pulito" })}
      detail={detail || undefined}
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

function RobotActions() {
  return (
    <CardActions>
      {useRobotActions().map(({ id, label, run }) => (
        <CardAction key={id} onClick={run}>
          {label}
        </CardAction>
      ))}
    </CardActions>
  );
}
