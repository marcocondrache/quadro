import { callService } from "home-assistant-js-websocket";
import { useConnection } from "@/lib/hass/hooks";

/** Attributes are whatever the integration sends, so anything but a number counts as missing. */
export function numberAttribute(value: unknown): number | undefined {
  return typeof value === "number" && Number.isFinite(value) ? value : undefined;
}

export function stringListAttribute(value: unknown): string[] {
  return Array.isArray(value) ? value.filter((item) => typeof item === "string") : [];
}

/** Calls a climate service with its data. Resolves to false when it fails. */
export function useClimateService(entityId: string) {
  const connection = useConnection();

  return (service: string, data: Record<string, string | number>): Promise<boolean> =>
    callService(connection, "climate", service, data, { entity_id: entityId }).then(
      () => true,
      () => false,
    );
}
