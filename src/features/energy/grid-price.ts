import { useQuery } from "@tanstack/react-query";
import { getConfig, type HassEntities } from "home-assistant-js-websocket";
import { minute } from "@/lib/clock";
import { useConnection, useHassValue } from "@/lib/hass/hooks";
import { polled } from "@/lib/hass/queries";
import type { EnergyPreferences, EnergySource } from "./energy-preferences";

/** Per kWh, in `currency`. */
export interface GridPrice {
  bought: number;
  /** Undefined when the Energy dashboard has no price for what is sold. */
  sold: number | undefined;
  currency: string;
}

/** The grid of the Energy dashboard that has a price for what is bought. */
export function pricedGrid({
  energy_sources: sources,
}: EnergyPreferences): EnergySource | undefined {
  return sources.find(
    (source) =>
      source.type === "grid" &&
      (isPrice(source.number_energy_price) || Boolean(source.entity_energy_price)),
  );
}

/**
 * The prices set on a grid: a fixed one, or the current state of a price entity.
 * Undefined while the price or the currency is unknown.
 */
export function useGridPrice(grid: EnergySource): GridPrice | undefined {
  const bought = usePrice(grid, "number_energy_price", "entity_energy_price");
  const sold = usePrice(grid, "number_energy_price_export", "entity_energy_price_export");
  const currency = useCurrency();

  return bought === undefined || currency === undefined ? undefined : { bought, sold, currency };
}

function usePrice(
  grid: EnergySource,
  fixed: "number_energy_price" | "number_energy_price_export",
  entity: "entity_energy_price" | "entity_energy_price_export",
): number | undefined {
  const fixedPrice = grid[fixed];
  const entityId = grid[entity];
  const entityPrice = useHassValue(({ states }) =>
    entityId ? pricePerKwh(states, entityId) : undefined,
  );
  return isPrice(fixedPrice) ? fixedPrice : entityPrice;
}

function isPrice(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value);
}

/** Converts a price per Wh or per MWh, as in "EUR/MWh", to one per kWh. */
function pricePerKwh(states: HassEntities, entityId: string): number | undefined {
  const entity = states[entityId];
  const price = Number.parseFloat(entity?.state ?? "");
  if (!Number.isFinite(price)) {
    return undefined;
  }
  const unit = String(entity?.attributes.unit_of_measurement ?? "");
  if (unit.endsWith("/MWh")) {
    return price / 1000;
  }
  return unit.endsWith("/Wh") ? price * 1000 : price;
}

/** The currency set in Home Assistant, read once an hour while it is shown. */
function useCurrency(): string | undefined {
  const connection = useConnection();
  const { data } = useQuery({
    ...polled(60 * minute),
    queryKey: ["currency"],
    queryFn: async () => (await getConfig(connection)).currency,
  });
  return data;
}
