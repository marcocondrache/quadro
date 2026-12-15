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
    <Card label="Robot">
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
}

function PanelText({ title, detail, trailing }: PanelTextProps) {
  return (
    <div className="flex min-h-12 items-start justify-between gap-3">
      <div className="min-w-0">
        <h2 className="text-row text-balance">{title}</h2>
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
          title={t({ en: "Whole floor", it: "Tutto il piano" })}
          detail={t({
            en: "Tap the map to choose only some rooms",
            it: "Tocca la mappa per scegliere solo alcune stanze",
          })}
        />
      ) : (
        <PanelText
          title={listRooms(names)}
          detail={t({ en: "Only the rooms you chose", it: "Solo le stanze che hai scelto" })}
          trailing={
            <IconButton
              aria-label={t({ en: "Clean the whole floor", it: "Pulisci tutto il piano" })}
              onClick={clear}
              className="-mt-2 -mr-2 text-ink-muted"
            >
              <XIcon weight="bold" className="size-5" aria-hidden="true" />
            </IconButton>
          }
        />
      )}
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
        title={room ?? t({ en: "At the station", it: "Alla stazione" })}
        detail={metrics}
        trailing={
          percent !== undefined && (
            <p className="text-title tabular-nums" aria-hidden="true">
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
          className="mt-3 h-1.5 rounded-full bg-elevated"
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
      <PanelButtons>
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
    <PanelButtons>
      {useRobotActions().map(({ id, label, run }) => (
        <PanelButton key={id} primary={id === "resume"} onClick={run}>
          {label}
        </PanelButton>
      ))}
    </PanelButtons>
  );
}

function PanelButtons({ children }: { children: ReactNode }) {
  return <div className="mt-4 grid auto-cols-fr grid-flow-col gap-2">{children}</div>;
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
