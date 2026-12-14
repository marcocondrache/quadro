import type { Connection } from "home-assistant-js-websocket";
import { plants, type Plant, type UsedEntity } from "./used-entities";

export interface Device {
  id: string;
  name?: string | null;
  name_by_user?: string | null;
  manufacturer?: string | null;
  model?: string | null;
  sw_version?: string | null;
  /** "service" for an account or a web service, which is no device of the house. */
  entry_type?: string | null;
}

export interface Registries {
  /** Home Assistant shortens the names: `ei` is the entity id, `di` the device id. */
  entities: { ei: string; di?: string }[];
  devices: Device[];
}

export async function fetchRegistries(connection: Connection): Promise<Registries> {
  const [{ entities }, devices] = await Promise.all([
    connection.sendMessagePromise<Pick<Registries, "entities">>({
      type: "config/entity_registry/list_for_display",
    }),
    connection.sendMessagePromise<Device[]>({ type: "config/device_registry/list" }),
  ]);
  return { entities, devices };
}

/** The devices behind the plants quadro reads, each once, in the order of the plants. */
export function plantDevices(
  used: UsedEntity[],
  { entities, devices }: Registries,
): { plant: Plant; device: Device }[] {
  const deviceIds = new Map(entities.map(({ ei, di }) => [ei, di]));
  const devicesById = new Map(devices.map((device) => [device.id, device]));
  const found = new Map<string, { plant: Plant; device: Device }>();

  for (const plant of plants) {
    for (const entity of used.filter((candidate) => candidate.plant === plant)) {
      const device = devicesById.get(deviceIds.get(entity.entityId) ?? "");
      if (device && device.entry_type !== "service" && !found.has(device.id)) {
        found.set(device.id, { plant, device });
      }
    }
  }
  return [...found.values()];
}
