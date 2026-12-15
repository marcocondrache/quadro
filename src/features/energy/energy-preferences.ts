import { useQuery } from "@tanstack/react-query";
import { minute } from "@/lib/clock";
import { useConnection } from "@/lib/hass/hooks";
import { keepTrying } from "@/lib/hass/queries";

export interface EnergySource {
  type: string;
  stat_energy_from?: string | null;
  stat_energy_to?: string | null;
  stat_rate?: string | null;
  stat_soc?: string | null;
  /** Grid: the price of a kWh bought, fixed or read from an entity. */
  number_energy_price?: number | null;
  entity_energy_price?: string | null;
  /** Grid: the price of a kWh sold. */
  number_energy_price_export?: number | null;
  entity_energy_price_export?: string | null;
  /** Solar: the config entries that forecast its production. */
  config_entry_solar_forecast?: string[] | null;
}

/** A device or a circuit of the house with its own meter. */
export interface EnergyDevice {
  stat_consumption: string;
  name?: string | null;
  /** The meter of another device that also counts this one, as a circuit its socket. */
  included_in_stat?: string | null;
}

/** The configuration of Home Assistant's Energy dashboard. */
export interface EnergyPreferences {
  energy_sources: EnergySource[];
  device_consumption?: EnergyDevice[];
}

export const noPreferences: EnergyPreferences = { energy_sources: [] };

/** The statistic of the device that counts this one too, if it is a device of the dashboard. */
export function parentOf(device: EnergyDevice, devices: EnergyDevice[]): string | undefined {
  const parent = device.included_in_stat;
  return parent && devices.some(({ stat_consumption }) => stat_consumption === parent)
    ? parent
    : undefined;
}

type StatisticField = "stat_energy_from" | "stat_energy_to" | "stat_rate" | "stat_soc";

/** The statistics that every source of a type has in a field. */
export function statisticsOf(
  { energy_sources: sources }: EnergyPreferences,
  type: string,
  field: StatisticField,
): string[] {
  return sources.flatMap((source) => {
    const statisticId = source[field];
    return source.type === type && statisticId ? [statisticId] : [];
  });
}

/** Undefined until Home Assistant has answered once. All callers share one request. */
export function useEnergyPreferences(): EnergyPreferences | undefined {
  const connection = useConnection();
  const { data } = useQuery({
    queryKey: ["energy-preferences"],
    queryFn: () => connection.sendMessagePromise<EnergyPreferences>({ type: "energy/get_prefs" }),
    // Read all over the app: not every component that mounts has to ask again.
    staleTime: 5 * minute,
    refetchOnReconnect: "always",
    retry: keepTrying,
  });
  return data;
}
