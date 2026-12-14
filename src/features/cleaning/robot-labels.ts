import { t } from "@/lib/i18n";

export const stateLabels: Record<string, string | undefined> = {
  docked: t({ en: "Docked", it: "Alla base" }),
  cleaning: t({ en: "Cleaning", it: "Pulisce" }),
  returning: t({ en: "Returning", it: "Rientra" }),
  paused: t({ en: "Paused", it: "In pausa" }),
  idle: t({ en: "Idle", it: "Fermo" }),
  error: t({ en: "Error", it: "Errore" }),
};
