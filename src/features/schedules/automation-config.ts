import type { Connection } from "home-assistant-js-websocket";
import { useEffect, useState } from "react";
import { useConnection } from "@/lib/hass/hooks";

export type Weekday = "mon" | "tue" | "wed" | "thu" | "fri" | "sat" | "sun";

export const weekdays: readonly Weekday[] = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"];

type Moment =
  /** `at` is a clock time like "22:00:00", or an entity that holds the time. */
  | { kind: "time"; at: string; offset: number }
  | { kind: "sun"; event: "sunrise" | "sunset"; offset: number }
  | { kind: "event" };

/** `days` are those on which the trigger can run the automation. */
export type Trigger = Moment & { days: readonly Weekday[] };

/** What an automation's configuration says about when it runs. */
export interface Timetable {
  triggers: Trigger[];
  /** Whether conditions can keep it from running on a day of its triggers. */
  conditional: boolean;
}

type Fields = Record<string, unknown>;

function isFields(value: unknown): value is Fields {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/** Home Assistant accepts one item where it accepts a list. */
function listOf(value: unknown): unknown[] {
  if (value === undefined || value === null) {
    return [];
  }
  return Array.isArray(value) ? value : [value];
}

/** Reads "-00:30:00", a number of seconds or `{ minutes: 30 }`, in milliseconds. */
function parseOffset(offset: unknown): number | undefined {
  if (offset === undefined) {
    return 0;
  }
  if (typeof offset === "number") {
    return offset * 1000;
  }
  if (isFields(offset)) {
    const { hours = 0, minutes = 0, seconds = 0 } = offset;
    const total = Number(hours) * 3600 + Number(minutes) * 60 + Number(seconds);
    return Number.isNaN(total) ? undefined : total * 1000;
  }
  const match = typeof offset === "string" && /^([+-])?(\d+):(\d\d)(?::(\d\d))?$/.exec(offset);
  if (!match) {
    return undefined;
  }
  const [, sign, hours, minutes, seconds = "0"] = match;
  const total = Number(hours) * 3600 + Number(minutes) * 60 + Number(seconds);
  return (sign === "-" ? -total : total) * 1000;
}

function timeMoments(at: unknown): Moment[] {
  return listOf(at).map((value) => {
    if (typeof value === "string") {
      return { kind: "time", at: value, offset: 0 };
    }
    const offset = isFields(value) ? parseOffset(value.offset) : undefined;
    return isFields(value) && typeof value.entity_id === "string" && offset !== undefined
      ? { kind: "time", at: value.entity_id, offset }
      : { kind: "event" };
  });
}

function parseMoments(trigger: Fields): Moment[] {
  // `platform` is the name `trigger` had before Home Assistant 2024.10.
  const type = trigger.trigger ?? trigger.platform;

  if (type === "time") {
    return timeMoments(trigger.at);
  }
  const offset = parseOffset(trigger.offset);
  if (type === "sun" && (trigger.event === "sunrise" || trigger.event === "sunset")) {
    return offset === undefined
      ? [{ kind: "event" }]
      : [{ kind: "sun", event: trigger.event, offset }];
  }
  return [{ kind: "event" }];
}

function enabledItems(value: unknown): Fields[] {
  return listOf(value)
    .filter(isFields)
    .filter((item) => item.enabled !== false);
}

/** The days of `days` that a `weekday` option allows too: all of them without one. */
function allowedBy(days: readonly Weekday[], option: unknown): readonly Weekday[] {
  return option === undefined ? days : days.filter((day) => listOf(option).includes(day));
}

/** Whether a condition asks for nothing but some days of the week. */
function onlyRestrictsDays(condition: unknown): boolean {
  return (
    isFields(condition) &&
    condition.condition === "time" &&
    condition.after === undefined &&
    condition.before === undefined
  );
}

export function parseTimetable(config: unknown): Timetable | undefined {
  if (!isFields(config)) {
    return undefined;
  }
  const triggers = enabledItems(config.triggers ?? config.trigger);
  if (triggers.length === 0) {
    return undefined;
  }

  const conditions = listOf(config.conditions ?? config.condition).filter(
    (condition) => !isFields(condition) || condition.enabled !== false,
  );
  const conditionDays = conditions
    .filter(isFields)
    .filter((condition) => condition.condition === "time")
    .reduce((days, condition) => allowedBy(days, condition.weekday), weekdays);

  return {
    triggers: triggers.flatMap((trigger) => {
      const days = allowedBy(conditionDays, trigger.weekday);
      return parseMoments(trigger).map((moment) => ({ ...moment, days }));
    }),
    conditional: !conditions.every(onlyRestrictsDays),
  };
}

/** Undefined when Home Assistant refuses the call or the configuration says nothing. */
async function fetchTimetable(
  connection: Connection,
  entityId: string,
): Promise<Timetable | undefined> {
  try {
    const { config } = await connection.sendMessagePromise<{ config?: unknown }>({
      type: "automation/config",
      entity_id: entityId,
    });
    return parseTimetable(config);
  } catch (error) {
    console.error("Could not read an automation's configuration", error);
    return undefined;
  }
}

export type Timetables = ReadonlyMap<string, Timetable | undefined>;

/**
 * The timetable of each automation, read once per visit. Undefined until all
 * have answered. `entityIds` is a comma separated list, stable between renders.
 */
export function useTimetables(entityIds: string): Timetables | undefined {
  const connection = useConnection();
  const [timetables, setTimetables] = useState<Timetables>();

  useEffect(() => {
    let stale = false;
    const ids = entityIds === "" ? [] : entityIds.split(",");
    void Promise.all(
      ids.map(async (id) => [id, await fetchTimetable(connection, id)] as const),
    ).then((entries) => {
      if (!stale) {
        setTimetables(new Map(entries));
      }
    });
    return () => {
      stale = true;
    };
  }, [connection, entityIds]);

  return timetables;
}
