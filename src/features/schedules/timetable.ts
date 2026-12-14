import { formatTime } from "@/lib/format";
import { formatLocale, t } from "@/lib/i18n";
import { weekdays, type Timetable, type Trigger, type Weekday } from "./automation-config";

/** When the sun sets and rises next, from `sun.sun`. */
export interface SunTimes {
  sunset: number | undefined;
  sunrise: number | undefined;
}

/** Reads the state of the entity a time trigger takes its time from. */
export type ReadState = (entityId: string) => string | undefined;

const day = 24 * 60 * 60 * 1000;

/** A time of every day, or a single date. */
type Time = { clock: string } | { date: number };

function readTime(at: string, offset: number, readState: ReadState): Time | undefined {
  const value = at.includes(".") ? readState(at) : at;
  if (value === undefined) {
    return undefined;
  }
  if (/^\d{1,2}:\d\d(:\d\d)?$/.test(value)) {
    return { clock: value };
  }
  // A timestamp sensor. A date without a time would be read as midnight UTC.
  const date = value.includes("T") ? Date.parse(value) : NaN;
  return Number.isNaN(date) ? undefined : { date: date + offset };
}

/** The clock time on a day counted from today. */
function onDay(clock: string, days: number, now: number): number {
  const [hours, minutes, seconds = 0] = clock.split(":").map(Number);
  const date = new Date(now);
  date.setDate(date.getDate() + days);
  return date.setHours(hours, minutes, seconds, 0);
}

/** The first of the candidates still to come that falls on an allowed day. */
function firstAllowed(
  candidates: number[],
  days: readonly Weekday[],
  now: number,
): number | undefined {
  // `getDay` counts from Sunday and `weekdays` from Monday.
  const allowed = (time: number) => days.includes(weekdays[(new Date(time).getDay() + 6) % 7]);
  return candidates.find((time) => time > now && allowed(time));
}

function nextRunOf(
  trigger: Trigger,
  sun: SunTimes,
  readState: ReadState,
  now: number,
): number | undefined {
  const week = [-1, 0, 1, 2, 3, 4, 5, 6, 7];

  if (trigger.kind === "time") {
    const time = readTime(trigger.at, trigger.offset, readState);
    if (time === undefined) {
      return undefined;
    }
    const candidates =
      "date" in time ? [time.date] : week.map((days) => onDay(time.clock, days, now));
    return firstAllowed(candidates, trigger.days, now);
  }
  if (trigger.kind === "sun") {
    const next = sun[trigger.event];
    if (next === undefined) {
      return undefined;
    }
    // With an offset the run can be the day before or after the sun's next event.
    // The sun moves a minute or two a day, close enough for the days ahead.
    return firstAllowed(
      week.map((days) => next + trigger.offset + days * day),
      trigger.days,
      now,
    );
  }
  return undefined;
}

/** When the next run is expected, for the triggers that say it in advance. */
export function nextRun(
  { triggers }: Timetable,
  sun: SunTimes,
  readState: ReadState,
  now: number,
): number | undefined {
  const runs = triggers
    .map((trigger) => nextRunOf(trigger, sun, readState, now))
    .filter((run) => run !== undefined);
  return runs.length > 0 ? Math.min(...runs) : undefined;
}

/** For example "30 min" or "1 h 15 min". */
function formatDuration(milliseconds: number): string {
  const total = Math.round(Math.abs(milliseconds) / 60_000);
  const hours = Math.floor(total / 60);
  const minutes = total % 60;
  return [hours > 0 && `${hours} h`, (minutes > 0 || hours === 0) && `${minutes} min`]
    .filter(Boolean)
    .join(" ");
}

const sunTexts = {
  sunset: t({
    en: { at: "at sunset", after: "after sunset", before: "before sunset" },
    it: { at: "al tramonto", after: "dopo il tramonto", before: "prima del tramonto" },
  }),
  sunrise: t({
    en: { at: "at sunrise", after: "after sunrise", before: "before sunrise" },
    it: { at: "all'alba", after: "dopo l'alba", before: "prima dell'alba" },
  }),
};

function describeSun(event: keyof typeof sunTexts, offset: number): string {
  const texts = sunTexts[event];
  if (offset === 0) {
    return texts.at;
  }
  return `${formatDuration(offset)} ${offset > 0 ? texts.after : texts.before}`;
}

function describeTrigger(trigger: Trigger, readState: ReadState): string {
  switch (trigger.kind) {
    case "sun":
      return describeSun(trigger.event, trigger.offset);
    case "time": {
      const time = readTime(trigger.at, trigger.offset, readState);
      if (time === undefined) {
        return t({ en: "at a varying time", it: "a un orario variabile" });
      }
      const at = formatTime("date" in time ? time.date : onDay(time.clock, 0, Date.now()));
      return t({ en: `at ${at}`, it: `alle ${at}` });
    }
    case "event":
      return t({ en: "on an event", it: "su evento" });
  }
}

const dayLabels: Record<Weekday, string> = {
  mon: t({ en: "Mon", it: "lun" }),
  tue: t({ en: "Tue", it: "mar" }),
  wed: t({ en: "Wed", it: "mer" }),
  thu: t({ en: "Thu", it: "gio" }),
  fri: t({ en: "Fri", it: "ven" }),
  sat: t({ en: "Sat", it: "sab" }),
  sun: t({ en: "Sun", it: "dom" }),
};

/** The days to name before some triggers that share them, or nothing to add. */
function describeDays(
  triggers: Trigger[],
  conditional: boolean,
  readState: ReadState,
): string | undefined {
  const [{ days }] = triggers;
  if (triggers.every((trigger) => trigger.kind === "event")) {
    return undefined;
  }
  if (days.length < weekdays.length) {
    return days.map((day) => dayLabels[day]).join(", ");
  }
  // "At sunset" already means every day, conditions can skip some days, and
  // a time read from a sensor can be a single date.
  const everyDay = (trigger: Trigger) => {
    const time =
      trigger.kind === "time" ? readTime(trigger.at, trigger.offset, readState) : undefined;
    return time !== undefined && "clock" in time;
  };
  const daily = !conditional && triggers.every(everyDay);
  return daily ? t({ en: "every day", it: "ogni giorno" }) : undefined;
}

const list = new Intl.ListFormat(formatLocale, { type: "conjunction" });

function describeGroup(triggers: Trigger[], conditional: boolean, readState: ReadState): string {
  const times = [...new Set(triggers.map((trigger) => describeTrigger(trigger, readState)))];
  return [describeDays(triggers, conditional, readState), list.format(times)]
    .filter(Boolean)
    .join(" ");
}

/** For example "Every day at 22:00", "At sunset" or "On an event". */
export function describeTimetable(
  { triggers, conditional }: Timetable,
  readState: ReadState,
): string | undefined {
  // A trigger left without a day never runs the automation.
  const running = triggers.filter((trigger) => trigger.days.length > 0);
  if (running.length === 0) {
    return undefined;
  }
  const byDays = new Map<string, Trigger[]>();
  for (const trigger of running) {
    const key = trigger.days.join();
    byDays.set(key, [...(byDays.get(key) ?? []), trigger]);
  }
  const groups = [...byDays.values()].map((group) => describeGroup(group, conditional, readState));

  const text = list.format(groups);
  return text.charAt(0).toUpperCase() + text.slice(1);
}
