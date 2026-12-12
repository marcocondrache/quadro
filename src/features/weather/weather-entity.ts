import type { HassEntities, HassEntity } from "home-assistant-js-websocket";
import { useHassValue } from "@/lib/hass/hooks";

/** The first weather entity of the house. */
export function useWeatherEntity(): HassEntity | undefined {
  return useHassValue(({ states }) => findWeather(states));
}

let weatherId: string | undefined;

// Runs on every state change, so it looks through all the entities only once.
function findWeather(states: HassEntities): HassEntity | undefined {
  if (!weatherId || !states[weatherId]) {
    weatherId = Object.keys(states).find((entityId) => entityId.startsWith("weather."));
  }
  return weatherId ? states[weatherId] : undefined;
}
