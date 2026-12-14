import type { HassEntities } from "home-assistant-js-websocket";
import { formatLocale, t } from "@/lib/i18n";
import { schedulesSettings, type ScheduleSection } from "./schedules-settings";

const configured = schedulesSettings.sections.filter((section) => section.automations.length > 0);

function byName(states: HassEntities) {
  const name = (entityId: string) => states[entityId]?.attributes.friendly_name ?? entityId;
  return (first: string, second: string) => name(first).localeCompare(name(second), formatLocale);
}

/** Whether the settings group the automations by subject. */
export const groupedBySubject = configured.length > 0;

/** The sections of the settings, or one with every automation while they list none. */
export function listedSections(states: HassEntities): ScheduleSection[] {
  if (groupedBySubject) {
    return configured.map(({ label, automations }) => ({
      label,
      automations: automations.filter((entityId) => entityId in states),
    }));
  }

  const automations = Object.keys(states).filter((entityId) => entityId.startsWith("automation."));
  return [
    {
      label: t({ en: "Automations", it: "Automazioni" }),
      automations: automations.sort(byName(states)),
    },
  ];
}

/** How many of the listed automations are switched on. */
export function countSwitchedOn(states: HassEntities): number {
  const entityIds = groupedBySubject
    ? new Set(configured.flatMap((section) => section.automations))
    : Object.keys(states).filter((entityId) => entityId.startsWith("automation."));

  let count = 0;
  for (const entityId of entityIds) {
    if (states[entityId]?.state === "on") {
      count += 1;
    }
  }
  return count;
}
