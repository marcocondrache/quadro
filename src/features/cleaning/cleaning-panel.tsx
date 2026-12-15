import { WarningIcon, XIcon } from "@phosphor-icons/react";
import { Button } from "@ui-sdk/react/button";
import type { ReactNode } from "react";
import { Bar } from "@/components/bar";
import { Card } from "@/components/card";
import { IconButton } from "@/components/icon-button";
import { useEntityService, useHassValue } from "@/lib/hass/hooks";
import { formatLocale, t } from "@/lib/i18n";
import { cleaningSettings, type Floor } from "./cleaning-settings";
import { ProgramButton } from "./program-button";
import {
  cleaningMetrics,
  currentRoom,
  formatPercent,
  hasJob,
  isAtStation,
  readNumber,
  robotId,
  robotPhase,
  robotProblems,
} from "./robot";
import { useRobotActions } from "./robot-actions";
import { roomLabel, useChosenRooms, useFloors, useRobotFloor, useRooms } from "./rooms";

/** What the robot will do on the floor being looked at, or how far it got with what it is doing. */
export function CleaningPanel({ floor }: { floor: Floor }) {
  return (
    // The rim keeps the lines of the map off the card where it lies over them.
    <Card label="Robot" className="ring-4 ring-canvas @2xl:ring-0">
      <RobotProblems />
      <PanelContent floor={floor} />
    </Card>
  );
}

function PanelContent({ floor }: { floor: Floor }) {
  const phase = useHassValue(({ states }) => robotPhase(states));
  const robotFloor = useRobotFloor();
  const underWay = useHassValue(({ states }) => hasJob(states[robotId]));

  if (phase === undefined) {
    return (
      <PanelText
        title={t({ en: "The robot is not responding", it: "Il robot non risponde" })}
        detail={t({
          en: "Check that it is on and connected",
          it: "Controlla che sia acceso e connesso",
        })}
      />
    );
  }
  if (underWay || phase === "paused") {
    return <CleaningUnderWay />;
  }
  if (phase === "error") {
    return <Stopped />;
  }
  if (robotFloor !== undefined && robotFloor !== floor.id) {
    return <OtherFloor floor={floor} robotFloor={robotFloor} />;
  }
  return <NextCleaning floor={floor} />;
}

function RobotProblems() {
  const problems = useHassValue(({ states }) => robotProblems(states));

  return problems === "" ? null : (
    <div className="mb-4 flex gap-2.5 rounded-md bg-danger/12 px-3 py-2.5 text-detail text-danger">
      <WarningIcon weight="fill" className="mt-px size-5 shrink-0" aria-hidden="true" />
      <p className="whitespace-pre-line">{problems}</p>
    </div>
  );
}

interface PanelTextProps {
  title: string;
  detail: string;
  trailing?: ReactNode;
  /** One line where the map is above, so it gets the room. A detail that doesn't fit is left out. */
  brief?: boolean;
}

function PanelText({ title, detail, trailing, brief = false }: PanelTextProps) {
  return (
    <div
      className={`flex justify-between gap-3 @2xl:min-h-12 @2xl:items-start ${brief ? "items-center" : "items-start"}`}
    >
      <div
        className={`min-w-0 ${brief ? "@max-2xl:flex @max-2xl:h-[1.625rem] @max-2xl:flex-wrap @max-2xl:items-baseline @max-2xl:gap-x-2 @max-2xl:overflow-hidden" : ""}`}
      >
        <h2 className={`text-row text-balance ${brief ? "@max-2xl:truncate" : ""}`}>{title}</h2>
        <p className="text-detail text-ink-muted tabular-nums">{detail}</p>
      </div>
      {trailing}
    </div>
  );
}

const roomList = new Intl.ListFormat(formatLocale);

/** For example "Living room, hallway, and bathroom". */
function listRooms(names: string[]): string {
  return roomList.format(names.map((name, index) => (index === 0 ? name : name.toLowerCase())));
}

function NextCleaning({ floor }: { floor: Floor }) {
  const { chosen, clear } = useChosenRooms(floor.id);
  const names = useRooms(floor.id)
    .filter(({ id }) => chosen.includes(id))
    .map(({ name }) => roomLabel(name));
  const actions = useRobotActions(chosen);

  return (
    <>
      {chosen.length === 0 ? (
        <PanelText
          brief
          title={t({ en: "Whole floor", it: "Tutto il piano" })}
          detail={t({ en: "Tap the rooms you want", it: "Tocca le stanze che vuoi" })}
        />
      ) : (
        <PanelText
          brief
          title={listRooms(names)}
          detail={t({ en: "Only the rooms you chose", it: "Solo le stanze che hai scelto" })}
          trailing={
            <IconButton
              aria-label={t({ en: "Clean the whole floor", it: "Pulisci tutto il piano" })}
              onClick={clear}
              className="-my-2.5 -mr-2 shrink-0 text-ink-muted"
            >
              <XIcon weight="bold" className="size-5" aria-hidden="true" />
            </IconButton>
          }
        />
      )}
      <div className="mt-3 flex flex-wrap gap-2 @2xl:flex-col @2xl:gap-4">
        <ProgramButton />
        <PanelButtons>
          {actions.map(({ id, label, run }) => (
            <PanelButton
              key={id}
              primary={id === "start"}
              onClick={async () => {
                if ((await run()) && id === "start") {
                  clear();
                }
              }}
            >
              {label}
            </PanelButton>
          ))}
        </PanelButtons>
      </div>
    </>
  );
}

function Stopped() {
  const room = useHassValue(({ states }) => currentRoom(states));

  return (
    <>
      <PanelText
        title={t({ en: "The robot needs a hand", it: "Il robot ha bisogno di una mano" })}
        detail={room ?? t({ en: "It stopped on its way", it: "Si è fermato per strada" })}
      />
      <PlainButtons />
    </>
  );
}

function CleaningUnderWay() {
  const room = useHassValue(({ states }) =>
    isAtStation(states) ? undefined : currentRoom(states),
  );
  const metrics = useHassValue(({ states }) => cleaningMetrics(states));
  const percent = useHassValue(({ states }) =>
    readNumber(states, cleaningSettings.cleaningProgress),
  );

  return (
    <>
      <PanelText
        brief
        title={room ?? t({ en: "At the station", it: "Alla stazione" })}
        detail={metrics}
        trailing={
          percent !== undefined && (
            <p className="text-row tabular-nums @2xl:text-title" aria-hidden="true">
              {formatPercent(percent)}
            </p>
          )
        }
      />
      {percent !== undefined && (
        <Bar
          aria-label={t({ en: "Cleaned", it: "Pulito" })}
          value={percent}
          max={100}
          className="mt-2 h-1.5 rounded-full bg-elevated @2xl:mt-3"
        />
      )}
      <PlainButtons />
    </>
  );
}

interface OtherFloorProps {
  floor: Floor;
  robotFloor: string;
}

/** The robot can't climb stairs, and has to be told which map to use. */
function OtherFloor({ floor, robotFloor }: OtherFloorProps) {
  const callEntityService = useEntityService();
  const there = useFloors()
    .find(({ id }) => id === robotFloor)
    ?.label.toLowerCase();

  return (
    <>
      <PanelText
        brief
        title={
          there === undefined
            ? t({ en: "The robot is on another floor", it: "Il robot è su un altro piano" })
            : t({ en: `The robot is on the ${there}`, it: `Il robot è al ${there}` })
        }
        detail={t({
          en: "To clean here, carry it over first",
          it: "Per pulire qui, prima portalo su questo piano",
        })}
      />
      <PanelButtons className="mt-3 @2xl:mt-4">
        <PanelButton
          onClick={() =>
            callEntityService("select", "select_option", cleaningSettings.floor, {
              option: floor.id,
            })
          }
        >
          {t({ en: "It's on this floor now", it: "Ora è su questo piano" })}
        </PanelButton>
      </PanelButtons>
    </>
  );
}

/** What can be asked once a cleaning began. */
function PlainButtons() {
  return (
    <PanelButtons className="mt-3 @2xl:mt-4">
      {useRobotActions().map(({ id, label, run }) => (
        <PanelButton key={id} primary={id === "resume"} onClick={run}>
          {label}
        </PanelButton>
      ))}
    </PanelButtons>
  );
}

interface PanelButtonsProps {
  className?: string;
  children: ReactNode;
}

function PanelButtons({ className = "", children }: PanelButtonsProps) {
  return (
    <div className={`grid grow auto-cols-fr grid-flow-col gap-2 ${className}`}>{children}</div>
  );
}

interface PanelButtonProps {
  /** The one thing most people came for. */
  primary?: boolean;
  onClick: () => Promise<unknown>;
  children: ReactNode;
}

function PanelButton({ primary = false, onClick, children }: PanelButtonProps) {
  return (
    <Button
      onClick={onClick}
      className={`h-12 rounded-md border-0 px-3 text-detail font-semibold whitespace-normal text-ink ${primary ? "bg-accent hover:bg-accent/85" : "bg-elevated hover:bg-elevated/70"}`}
    >
      {children}
    </Button>
  );
}
