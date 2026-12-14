import { cleaningSettings } from "@/features/cleaning/cleaning-settings";
import { controlsSettings } from "@/features/controls/controls-settings";
import { useEnergyEntities, type EnergyEntities } from "@/features/energy/energy-entities";
import { heatingSettings } from "@/features/heating/heating-settings";
import { mediaSettings } from "@/features/media/media-settings";
import { useWeatherEntity } from "@/features/weather/weather-entity";

/** The kinds of device that get a card in "La mia casa", in the order of the cards. */
export const plants = ["energy", "robot", "intercom", "media"] as const;

export type Plant = (typeof plants)[number];

export interface UsedEntity {
  entityId: string;
  /** How quadro calls it. Without one, its name in Home Assistant. */
  label?: string;
  /** Set when its device is one of the plants of the house. */
  plant?: Plant;
}

const { gates, blind, robot, lights } = controlsSettings;
const { entities: heating } = heatingSettings;

// Only the players the settings list: the ones found while they list none come and go.
const mediaEntities = mediaSettings.players.flatMap(
  ({ label, entityId, apps = [], remote }): UsedEntity[] => [
    { entityId, label, plant: "media" },
    // The remote belongs to the TV's own device; the apps may have devices of their own.
    ...(remote
      ? [{ entityId: remote, label: `Telecomando ${label}`, plant: "media" as const }]
      : []),
    ...apps.map((app) => ({ entityId: app })),
  ],
);

const robotSensors = [
  { entityId: cleaningSettings.battery, label: "Batteria del robot" },
  { entityId: cleaningSettings.currentRoom, label: "Stanza del robot" },
  { entityId: cleaningSettings.error, label: "Errori del robot" },
  ...cleaningSettings.consumables.map(({ label, entityId }) => ({
    entityId,
    label: `${label} del robot`,
  })),
];

// The settings leave a sensor empty when the robot doesn't have it.
const cleaningEntities = robotSensors
  .filter(({ entityId }) => entityId !== "")
  .map((sensor): UsedEntity => ({ ...sensor, plant: "robot" }));

/** What the settings of the features name. Add the entities of a new feature here. */
const settingsEntities: UsedEntity[] = [
  { entityId: robot, label: "Robot", plant: "robot" },
  { entityId: gates.pedestrian, label: "Cancelletto", plant: "intercom" },
  { entityId: gates.driveway, label: "Cancello", plant: "intercom" },
  { entityId: blind, label: "Veneziana" },
  ...lights,
  // No plant: it is the meter of the heat pump, whose device is not the heat pump.
  { entityId: heating.power, label: "Pompa di calore" },
  { entityId: heating.outsideTemperature, label: "Sensore esterno" },
  ...heating.thermostats.map((entityId) => ({ entityId })),
  ...heating.zones.map(({ entityId, label }) => ({
    entityId,
    label: `Riscaldamento ${label.toLowerCase()}`,
  })),
  ...mediaEntities,
  ...cleaningEntities,
];

function energyUsed({ power, batteryLevel }: EnergyEntities): UsedEntity[] {
  const inverterAndBatteries = [...power.solar, ...power.battery];
  if (batteryLevel) {
    inverterAndBatteries.push(batteryLevel);
  }

  return [
    ...inverterAndBatteries.map((entityId) => ({ entityId, plant: "energy" as const })),
    ...[...power.grid, ...power.home].map((entityId) => ({ entityId })),
  ];
}

/** Every entity quadro reads, each once. */
export function useUsedEntities(): UsedEntity[] {
  const energy = useEnergyEntities();
  const weather = useWeatherEntity()?.entity_id;

  const used = [
    ...energyUsed(energy),
    ...settingsEntities,
    ...(weather ? [{ entityId: weather, label: "Meteo" }] : []),
  ];
  return [...new Map(used.map((entity) => [entity.entityId, entity])).values()];
}
