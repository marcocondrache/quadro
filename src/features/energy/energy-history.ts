import type { Connection } from "home-assistant-js-websocket";
import { useConnection } from "@/lib/hass/hooks";
import { Observable, useObservable } from "@/lib/observable";
import { Polled } from "@/lib/polled";
import { addPaths, noMeters, noPaths, tracePaths } from "./energy-paths";
import type { EnergyMeters, EnergyPaths } from "./energy-paths";
import { statisticsOf, useEnergyPreferences, type EnergyPreferences } from "./energy-preferences";
import { statisticsInterval } from "./statistics";

export type EnergyPeriod = "day" | "week" | "month" | "year";

/** One step along the chart: 5 minutes of a day, a day of a week or a month, or a month of the year. */
export interface EnergySlot {
  start: number;
  /** In kW for 5 minutes, in kWh for a day or a month. Undefined without readings, as in the future. */
  paths: EnergyPaths | undefined;
}

export interface EnergyHistory {
  /** In kWh. */
  totals: EnergyPaths;
  slots: EnergySlot[];
}

interface StatisticRow {
  start: number;
  /** The average of a power. */
  mean?: number | null;
  /** How much a total has grown. */
  change?: number | null;
}

type Statistics = Record<string, StatisticRow[] | undefined>;

const hour = 60 * 60 * 1000;

function fetchStatistics(
  connection: Connection,
  start: number,
  period: "5minute" | "hour",
  statisticIds: string[],
  end?: number,
): Promise<Statistics> {
  return connection.sendMessagePromise<Statistics>({
    type: "recorder/statistics_during_period",
    start_time: new Date(start).toISOString(),
    end_time: end === undefined ? undefined : new Date(end).toISOString(),
    period,
    statistic_ids: statisticIds,
    types: ["mean", "change"],
    units: { energy: "kWh", power: "kW" },
  });
}

async function fetchDay(
  connection: Connection,
  preferences: EnergyPreferences,
): Promise<EnergyHistory> {
  const midnight = startOfDay(0);
  const energy = energyMeters(preferences);
  const power = powerSources(preferences);
  const statistics = await fetchStatistics(connection, midnight, "5minute", [
    ...Object.values(energy).flat(),
    ...Object.values(power).flat(),
  ]);

  return {
    totals: sumPaths(hourlyPaths(statistics, energy).values()),
    slots: powerSlots(statistics, power, midnight, startOfDay(1)),
  };
}

async function fetchDays(
  connection: Connection,
  preferences: EnergyPreferences,
  count: number,
): Promise<EnergyHistory> {
  const days = Array.from({ length: count }, (_, index) => startOfDay(index + 1 - count));
  const energy = energyMeters(preferences);
  const statistics = await fetchStatistics(
    connection,
    days[0],
    "hour",
    Object.values(energy).flat(),
  );
  const hours = [...hourlyPaths(statistics, energy)];

  const slots = days.map((start, index) => {
    const end = days[index + 1] ?? Infinity;
    const ofDay = hours.filter(([time]) => time >= start && time < end);
    return { start, paths: sumPaths(ofDay.map(([, paths]) => paths)) };
  });
  return { totals: sumPaths(slots.map(({ paths }) => paths)), slots };
}

/**
 * The months of this year, Jan to Dec. Past months are added up from their hours
 * once and kept in `pastMonths`, since they no longer change: only the current
 * month is fetched again.
 */
async function fetchYear(
  connection: Connection,
  preferences: EnergyPreferences,
  pastMonths: Map<number, EnergyPaths>,
): Promise<EnergyHistory> {
  const today = new Date();
  const months = Array.from({ length: 13 }, (_, index) =>
    new Date(today.getFullYear(), index, 1).getTime(),
  );
  const current = today.getMonth();
  const energy = energyMeters(preferences);

  const fetchMonth = async (index: number) => {
    const [start, end] = [months[index], months[index + 1]];
    const statistics = await fetchStatistics(
      connection,
      start,
      "hour",
      Object.values(energy).flat(),
      end,
    );
    const hours = [...hourlyPaths(statistics, energy)];
    return sumPaths(
      hours.filter(([time]) => time >= start && time < end).map(([, paths]) => paths),
    );
  };

  const keepPastMonth = async (index: number) => {
    pastMonths.set(months[index], await fetchMonth(index));
  };
  const [currentMonth] = await Promise.all([
    fetchMonth(current),
    ...months
      .slice(0, current)
      .flatMap((start, index) => (pastMonths.has(start) ? [] : [keepPastMonth(index)])),
  ]);

  const slots = months.slice(0, 12).map((start, index) => ({
    start,
    paths: index < current ? pastMonths.get(start) : index === current ? currentMonth : undefined,
  }));
  return { totals: sumPaths(slots.flatMap(({ paths }) => paths ?? [])), slots };
}

/** Local midnight, some days from today. */
export function startOfDay(days: number): number {
  const date = new Date();
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days).getTime();
}

function energyMeters(preferences: EnergyPreferences): Record<keyof EnergyMeters, string[]> {
  return {
    solar: statisticsOf(preferences, "solar", "stat_energy_from"),
    fromBattery: statisticsOf(preferences, "battery", "stat_energy_from"),
    toBattery: statisticsOf(preferences, "battery", "stat_energy_to"),
    fromGrid: statisticsOf(preferences, "grid", "stat_energy_from"),
    toGrid: statisticsOf(preferences, "grid", "stat_energy_to"),
  };
}

/**
 * The energy that moved in each hour, by its start. The meters count in steps of
 * 10 Wh: over 5 minutes those steps would pass for energy from the wrong source.
 */
function hourlyPaths(
  statistics: Statistics,
  meters: Record<keyof EnergyMeters, string[]>,
): Map<number, EnergyPaths> {
  const hours = new Map<number, EnergyMeters>();

  for (const meter of Object.keys(meters) as (keyof EnergyMeters)[]) {
    for (const { start, change } of meters[meter].flatMap((id) => statistics[id] ?? [])) {
      const time = start - (start % hour);
      const counted = hours.get(time) ?? { ...noMeters };
      counted[meter] += Math.max(0, change ?? 0);
      hours.set(time, counted);
    }
  }
  return new Map([...hours].map(([time, counted]) => [time, tracePaths(counted)]));
}

function sumPaths(paths: Iterable<EnergyPaths>): EnergyPaths {
  let total = noPaths;
  for (const path of paths) {
    total = addPaths(total, path);
  }
  return total;
}

type PowerSources = Record<"solar" | "battery" | "grid", string[]>;

function powerSources(preferences: EnergyPreferences): PowerSources {
  return {
    solar: statisticsOf(preferences, "solar", "stat_rate"),
    battery: statisticsOf(preferences, "battery", "stat_rate"),
    grid: statisticsOf(preferences, "grid", "stat_rate"),
  };
}

function powerSlots(
  statistics: Statistics,
  sources: PowerSources,
  from: number,
  until: number,
): EnergySlot[] {
  const solar = averages(statistics, sources.solar);
  const battery = averages(statistics, sources.battery);
  const grid = averages(statistics, sources.grid);

  return Array.from({ length: (until - from) / statisticsInterval }, (_, index) => {
    const start = from + index * statisticsInterval;
    const power = { solar: solar(start), battery: battery(start), grid: grid(start) };
    return { start, paths: Object.values(power).some(Number.isNaN) ? undefined : pathsOf(power) };
  });
}

/** Batteries are positive while they discharge and the grid while the house buys from it. */
function pathsOf(power: Record<keyof PowerSources, number>): EnergyPaths {
  return tracePaths({
    solar: Math.max(0, power.solar),
    fromBattery: Math.max(0, power.battery),
    toBattery: Math.max(0, -power.battery),
    fromGrid: Math.max(0, power.grid),
    toGrid: Math.max(0, -power.grid),
  });
}

/** Reads the total average of some statistics at a time: not a number if one of them is missing. */
function averages(statistics: Statistics, statisticIds: string[]): (start: number) => number {
  const byStart = statisticIds.map(
    (id) => new Map(statistics[id]?.map(({ start, mean }) => [start, mean ?? NaN])),
  );
  return (start) => byStart.reduce((sum, means) => sum + (means.get(start) ?? NaN), 0);
}

type Histories = Record<EnergyPeriod, Polled<EnergyHistory>>;

function createHistories(connection: Connection, preferences: EnergyPreferences): Histories {
  const pastMonths = new Map<number, EnergyPaths>();
  const every5Minutes = (fetch: () => Promise<EnergyHistory>) =>
    new Polled(fetch, statisticsInterval);

  return {
    day: every5Minutes(() => fetchDay(connection, preferences)),
    week: every5Minutes(() => fetchDays(connection, preferences, 7)),
    month: every5Minutes(() => fetchDays(connection, preferences, 30)),
    year: every5Minutes(() => fetchYear(connection, preferences, pastMonths)),
  };
}

// Keyed by the preferences, so new ones bring new histories, as after a reconnect.
const stores = new WeakMap<EnergyPreferences, Histories>();

function historiesOf(connection: Connection, preferences: EnergyPreferences): Histories {
  const histories = stores.get(preferences) ?? createHistories(connection, preferences);
  stores.set(preferences, histories);
  return histories;
}

const unknownHistory = new Observable<EnergyHistory | undefined>(undefined);

/**
 * Where the energy of today, of the last 7 or 30 days, or of this year came from
 * and went. Every caller of a period shares its requests.
 */
export function useEnergyHistory(period: EnergyPeriod): EnergyHistory | undefined {
  const connection = useConnection();
  const preferences = useEnergyPreferences();
  return useObservable(preferences ? historiesOf(connection, preferences)[period] : unknownHistory);
}
