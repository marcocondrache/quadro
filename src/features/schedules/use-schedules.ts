import { useNow } from "@/lib/clock";
import { useHassValue } from "@/lib/hass/hooks";
import { useTimetables, type Timetables } from "./automation-config";
import { listedSections } from "./listed-automations";
import type { ScheduleSection } from "./schedules-settings";
import { describeTimetable, nextRun, type ReadState, type SunTimes } from "./timetable";

export interface Schedule {
  entityId: string;
  /** For example "Al tramonto". Undefined when the configuration can't tell. */
  when: string | undefined;
  /** The next run, while the automation is on and its triggers say it. */
  next: number | undefined;
}

export interface Schedules {
  /** False until Home Assistant has sent every configuration. */
  loaded: boolean;
  sections: { label: string; schedules: Schedule[] }[];
}

type Upcoming = Schedule & { next: number };

/** The schedule that runs first, among those that say when. */
export function soonest(schedules: Schedule[]): Upcoming | undefined {
  return schedules
    .filter((schedule): schedule is Upcoming => schedule.next !== undefined)
    .sort((first, second) => first.next - second.next)[0];
}

/**
 * The listed automations with when they run. It reads from the store only what
 * changes those texts, so the page doesn't render for every state of the house.
 */
export function useSchedules(): Schedules {
  // As text, so that an unchanged list doesn't render again.
  const sections = JSON.parse(
    useHassValue((state) => JSON.stringify(listedSections(state.states))),
  ) as ScheduleSection[];
  const entityIds = sections.flatMap((section) => section.automations);

  const timetables = useTimetables(entityIds.join(","));
  const readState = useTimeEntities(timetables);
  const sun = useSunTimes();
  const switchedOn = useHassValue((state) =>
    entityIds.filter((entityId) => state.states[entityId]?.state === "on").join(","),
  ).split(",");
  const now = useNow();

  const scheduleOf = (entityId: string): Schedule => {
    const timetable = timetables?.get(entityId);
    return {
      entityId,
      when: timetable && describeTimetable(timetable, readState),
      next:
        timetable && switchedOn.includes(entityId)
          ? nextRun(timetable, sun, readState, now)
          : undefined,
    };
  };

  return {
    loaded: timetables !== undefined,
    sections: sections
      .filter((section) => section.automations.length > 0)
      .map(({ label, automations }) => ({ label, schedules: automations.map(scheduleOf) })),
  };
}

/** Reads the entities that time triggers take their time from. */
function useTimeEntities(timetables: Timetables | undefined): ReadState {
  const entityIds = [...(timetables?.values() ?? [])]
    .flatMap((timetable) => timetable?.triggers ?? [])
    .flatMap((trigger) => (trigger.kind === "time" && trigger.at.includes(".") ? trigger.at : []));

  const states = new Map(
    JSON.parse(
      useHassValue((state) =>
        JSON.stringify(entityIds.map((id) => [id, state.states[id]?.state ?? null])),
      ),
    ) as [string, string | null][],
  );
  return (entityId) => states.get(entityId) ?? undefined;
}

function useSunTimes(): SunTimes {
  const sunset = useHassValue((state) => state.states["sun.sun"]?.attributes.next_setting);
  const sunrise = useHassValue((state) => state.states["sun.sun"]?.attributes.next_rising);

  return { sunset: parseTime(sunset), sunrise: parseTime(sunrise) };
}

function parseTime(value: unknown): number | undefined {
  const time = typeof value === "string" ? Date.parse(value) : NaN;
  return Number.isNaN(time) ? undefined : time;
}
