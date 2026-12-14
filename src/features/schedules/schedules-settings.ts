import { t } from "@/lib/i18n";

export interface ScheduleSection {
  label: string;
  /** The entity ids of its automations, like "automation.luci_spente_di_notte". */
  automations: string[];
}

/**
 * The automations of "Schedules", by subject. While no section lists any, the page
 * shows every automation of the house together. Adjust it to the installation.
 */
export const schedulesSettings: { sections: ScheduleSection[] } = {
  sections: [
    { label: t({ en: "Heating", it: "Riscaldamento" }), automations: [] },
    { label: t({ en: "Blind", it: "Veneziana" }), automations: [] },
    { label: "Robot", automations: [] },
    { label: t({ en: "Lights", it: "Luci" }), automations: [] },
    { label: "Media", automations: [] },
  ],
};
