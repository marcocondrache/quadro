import { type QueryClient, skipToken, useQuery } from "@tanstack/react-query";
import type { Connection } from "home-assistant-js-websocket";
import { useToday } from "@/lib/clock";
import { useConnection } from "@/lib/hass/hooks";
import { polled } from "@/lib/hass/queries";
import { addPaths, noMeters, noPaths, tracePaths } from "./energy-paths";
import type { EnergyMeters, EnergyPaths } from "./energy-paths";
import {
  parentOf,
  statisticsOf,
  useEnergyPreferences,
  type EnergyPreferences,
} from "./energy-preferences";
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
  devices: DeviceUsage;
}

/** What the devices of the Energy dashboard used over the period, in kWh. */
export interface DeviceUsage {
  /** By the statistic of each device, from `since`. */
  used: Record<string, number>;
  /** What the whole house used from `since`. */
  home: number;
  /**
   * The first hour every device that no other one counts had a reading, when they
   * have some. Before it, the devices would add up to less than the house used.
   */
  since: number | undefined;
}

const noDeviceUsage: DeviceUsage = { used: {}, home: 0, since: undefined };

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

/** Today's totals alone, without the power and the devices that `fetchDay` reads too. */
async function fetchTotalsToday(
  connection: Connection,
  preferences: EnergyPreferences,
): Promise<EnergyPaths> {
  const energy = energyMeters(preferences);
  const statisticIds = Object.values(energy).flat();
  const statistics = await fetchStatistics(connection, startOfDay(0), "5minute", statisticIds);
  return sumPaths(hourlyPaths(statistics, energy).values());
}

async function fetchDay(
  connection: Connection,
  preferences: EnergyPreferences,
): Promise<EnergyHistory> {
  const midnight = startOfDay(0);
  const energy = energyMeters(preferences);
  const power = powerSources(preferences);
  const devices = energyDevices(preferences);
  const statistics = await fetchStatistics(connection, midnight, "5minute", [
    ...Object.values(energy).flat(),
    ...Object.values(power).flat(),
    ...devices.all,
  ]);
  const hours = hourlyPaths(statistics, energy);

  return {
    totals: sumPaths(hours.values()),
    slots: powerSlots(statistics, power, midnight, startOfDay(1)),
    devices: deviceUsage(statistics, devices, hours),
  };
}

/**
 * The hourly statistics from a time until now. Those before yesterday are kept for the
 * day: only yesterday and today are fetched again, since the recorder may still add to them.
 */
async function readHours(
  connection: Connection,
  client: QueryClient,
  start: number,
  statisticIds: string[],
): Promise<Statistics> {
  const yesterday = startOfDay(-1);
  const [settled, recent] = await Promise.all([
    client.fetchQuery({
      queryKey: ["settled-hours", start, yesterday, statisticIds],
      queryFn: () => fetchStatistics(connection, start, "hour", statisticIds, yesterday),
      staleTime: Infinity,
    }),
    fetchStatistics(connection, yesterday, "hour", statisticIds),
  ]);

  return Object.fromEntries(
    statisticIds.map((id) => {
      const before = (settled[id] ?? []).filter((row) => row.start < yesterday);
      return [id, [...before, ...(recent[id] ?? [])]];
    }),
  );
}

/** The history of the last `count` days, today included. */
async function fetchDays(
  count: number,
  connection: Connection,
  preferences: EnergyPreferences,
  client: QueryClient,
): Promise<EnergyHistory> {
  const energy = energyMeters(preferences);
  const devices = energyDevices(preferences);
  const days = Array.from({ length: count }, (_, index) => startOfDay(index + 1 - count));
  const statistics = await readHours(connection, client, days[0], [
    ...Object.values(energy).flat(),
    ...devices.all,
  ]);
  const byHour = hourlyPaths(statistics, energy);
  const hours = [...byHour];

  const slots = days.map((start, index) => {
    const end = days[index + 1] ?? Infinity;
    const ofDay = hours.filter(([time]) => time >= start && time < end);
    return { start, paths: sumPaths(ofDay.map(([, paths]) => paths)) };
  });
  return {
    totals: sumPaths(slots.map(({ paths }) => paths)),
    slots,
    devices: deviceUsage(statistics, devices, byHour),
  };
}

interface MonthTotals {
  paths: EnergyPaths;
  devices: DeviceUsage;
}

/**
 * The months of this year, Jan to Dec. Past months are added up from their hours
 * once and kept, since they no longer change: only the current month is fetched
 * again, and the last one on the day after it ends.
 */
async function fetchYear(
  connection: Connection,
  preferences: EnergyPreferences,
  client: QueryClient,
): Promise<EnergyHistory> {
  const today = new Date();
  const months = Array.from({ length: 13 }, (_, index) =>
    new Date(today.getFullYear(), index, 1).getTime(),
  );
  const current = today.getMonth();
  const energy = energyMeters(preferences);
  const devices = energyDevices(preferences);

  const fetchMonth = async (index: number): Promise<MonthTotals> => {
    const [start, end] = [months[index], months[index + 1]];
    const statistics = await fetchStatistics(
      connection,
      start,
      "hour",
      [...Object.values(energy).flat(), ...devices.all],
      end,
    );
    const hours = new Map(
      [...hourlyPaths(statistics, energy)].filter(([time]) => time >= start && time < end),
    );
    return { paths: sumPaths(hours.values()), devices: deviceUsage(statistics, devices, hours) };
  };

  const readMonth = (index: number): Promise<MonthTotals> => {
    // The recorder may still add the last hours of a month that has just ended.
    const settled = months[index + 1] <= startOfDay(-1);
    return settled
      ? client.fetchQuery({
          queryKey: ["settled-month", months[index], preferences],
          queryFn: () => fetchMonth(index),
          staleTime: Infinity,
          gcTime: Infinity,
        })
      : fetchMonth(index);
  };
  const known = await Promise.all(
    Array.from({ length: current + 1 }, (_, index) => readMonth(index)),
  );

  return {
    totals: sumPaths(known.map(({ paths }) => paths)),
    slots: months.slice(0, 12).map((start, index) => ({ start, paths: known[index]?.paths })),
    devices: known.map(({ devices }) => devices).reduce(addDeviceUsage, noDeviceUsage),
  };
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

interface EnergyDevices {
  all: string[];
  /** The devices that no other one counts: together they make what the house used. */
  outermost: string[];
}

function energyDevices(preferences: EnergyPreferences): EnergyDevices {
  const devices = preferences.device_consumption ?? [];
  return {
    all: devices.map(({ stat_consumption }) => stat_consumption),
    outermost: devices
      .filter((device) => parentOf(device, devices) === undefined)
      .map(({ stat_consumption }) => stat_consumption),
  };
}

/**
 * Counts from the hour every outermost device had a reading, so that what they
 * used and what the house used cover the same time, as when a meter was added
 * during the period.
 */
function deviceUsage(
  statistics: Statistics,
  devices: EnergyDevices,
  hours: Map<number, EnergyPaths>,
): DeviceUsage {
  const firstReadings = devices.outermost.map((id) => statistics[id]?.[0]?.start);
  if (firstReadings.length === 0 || firstReadings.some((start) => start === undefined)) {
    return noDeviceUsage;
  }
  const latest = Math.max(...(firstReadings as number[]));
  const since = latest - (latest % hour);

  const used: Record<string, number> = {};
  for (const id of devices.all) {
    const rows = (statistics[id] ?? []).filter(({ start }) => start >= since);
    used[id] = rows.reduce((sum, { change }) => sum + Math.max(0, change ?? 0), 0);
  }
  let home = 0;
  for (const [time, paths] of hours) {
    if (time >= since) {
      home += paths.solarToHome + paths.batteryToHome + paths.gridToHome;
    }
  }
  return { used, home, since };
}

function addDeviceUsage(a: DeviceUsage, b: DeviceUsage): DeviceUsage {
  if (a.since === undefined || b.since === undefined) {
    return a.since === undefined ? b : a;
  }
  const used = { ...a.used };
  for (const [id, kwh] of Object.entries(b.used)) {
    used[id] = (used[id] ?? 0) + kwh;
  }
  return { used, home: a.home + b.home, since: Math.min(a.since, b.since) };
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

const historyFetchers: Record<
  EnergyPeriod,
  (
    connection: Connection,
    preferences: EnergyPreferences,
    client: QueryClient,
  ) => Promise<EnergyHistory>
> = {
  day: fetchDay,
  week: (...args) => fetchDays(7, ...args),
  month: (...args) => fetchDays(30, ...args),
  year: fetchYear,
};

/**
 * Where the energy of today, of the last 7 or 30 days, or of this year came from
 * and went. Every caller of a period shares its requests.
 */
export function useEnergyHistory(period: EnergyPeriod): EnergyHistory | undefined {
  const connection = useConnection();
  const preferences = useEnergyPreferences();
  const { data } = useQuery({
    ...polled(statisticsInterval),
    queryKey: ["energy-history", period, useToday(), preferences],
    queryFn: preferences
      ? ({ client }) => historyFetchers[period](connection, preferences, client)
      : skipToken,
  });
  return data;
}

/** What `useEnergyHistory("day")` totals, for a fraction of its rows. In kWh. */
export function useTotalsToday(): EnergyPaths | undefined {
  const connection = useConnection();
  const preferences = useEnergyPreferences();
  const { data } = useQuery({
    ...polled(statisticsInterval),
    queryKey: ["energy-totals", useToday(), preferences],
    queryFn: preferences ? () => fetchTotalsToday(connection, preferences) : skipToken,
  });
  return data;
}
