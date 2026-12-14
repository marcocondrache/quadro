export interface ScheduleSection {
  label: string;
  /** The entity ids of its automations, like "automation.luci_spente_di_notte". */
  automations: string[];
}

/**
 * The automations of "Programmi", by subject. While no section lists any, the page
 * shows every automation of the house together. Adjust it to the installation.
 */
export const schedulesSettings: { sections: ScheduleSection[] } = {
  sections: [
    { label: "Riscaldamento", automations: [] },
    { label: "Veneziana", automations: [] },
    { label: "Robot", automations: [] },
    { label: "Luci", automations: [] },
    { label: "Media", automations: [] },
  ],
};
