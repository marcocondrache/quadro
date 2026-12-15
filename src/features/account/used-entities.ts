import { cleaningSettings } from "@/features/cleaning/cleaning-settings";
import { controlsSettings } from "@/features/controls/controls-settings";
import { useEnergyEntities, type EnergyEntities } from "@/features/energy/energy-entities";
import { heatingSettings } from "@/features/heating/heating-settings";
import { mediaSettings } from "@/features/media/media-settings";
import { useWeatherEntity } from "@/features/weather/weather-entity";
import { t } from "@/lib/i18n";

/** The kinds of device that get a card in "My home", in the order of the cards. */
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
      ? [
          {
            entityId: remote,
            label: t({ en: `${label} remote`, it: `Telecomando ${label}` }),
            plant: "media" as const,
          },
        ]
      : []),
    ...apps.map((app) => ({ entityId: app })),
  ],
);

// Left out, as the robot turns them off when they don't apply, which would report them as
// unavailable: its room, its progress, and the settings its program decides.
const robotSensors = [
  {
    entityId: cleaningSettings.activity,
    label: t({ en: "Robot activity", it: "Attività del robot" }),
  },
  {
    entityId: cleaningSettings.battery,
    label: t({ en: "Robot battery", it: "Batteria del robot" }),
  },
  { entityId: cleaningSettings.error, label: t({ en: "Robot errors", it: "Errori del robot" }) },
  { entityId: cleaningSettings.map, label: t({ en: "Robot map", it: "Mappa del robot" }) },
  ...cleaningSettings.floors.map(({ label, map }) => ({
    entityId: map,
    label: t({
      en: `Robot map, ${label.toLowerCase()}`,
      it: `Mappa del robot, ${label.toLowerCase()}`,
    }),
  })),
  {
    entityId: cleaningSettings.history,
    label: t({ en: "Robot history", it: "Storico del robot" }),
  },
  ...cleaningSettings.consumables.map(({ label, entityId }) => ({
    entityId,
    label: t({ en: `Robot ${label.toLowerCase()}`, it: `${label} del robot` }),
  })),
];

// The settings leave a sensor empty when the robot doesn't have it.
const cleaningEntities = robotSensors
  .filter(({ entityId }) => entityId !== "")
  .map((sensor): UsedEntity => ({ ...sensor, plant: "robot" }));

/** What the settings of the features name. Add the entities of a new feature here. */
const settingsEntities: UsedEntity[] = [
  { entityId: robot, label: "Robot", plant: "robot" },
  {
    entityId: gates.pedestrian,
    label: t({ en: "Pedestrian gate", it: "Cancelletto" }),
    plant: "intercom",
  },
  {
    entityId: gates.driveway,
    label: t({ en: "Driveway gate", it: "Cancello" }),
    plant: "intercom",
  },
  { entityId: blind, label: t({ en: "Blind", it: "Veneziana" }) },
  ...lights,
  // No plant: it is the meter of the heat pump, whose device is not the heat pump.
  { entityId: heating.power, label: t({ en: "Heat pump", it: "Pompa di calore" }) },
  {
    entityId: heating.outsideTemperature,
    label: t({ en: "Outdoor sensor", it: "Sensore esterno" }),
  },
  ...heating.thermostats.map((entityId) => ({ entityId })),
  ...heating.zones.map(({ entityId, label }) => ({
    entityId,
    label: t({ en: `${label} heating`, it: `Riscaldamento ${label.toLowerCase()}` }),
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
    ...(weather ? [{ entityId: weather, label: t({ en: "Weather", it: "Meteo" }) }] : []),
  ];
  return [...new Map(used.map((entity) => [entity.entityId, entity])).values()];
}
