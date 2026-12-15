import { t } from "@/lib/i18n";
import type { RobotPhase } from "./robot";

export const phaseLabels: Record<RobotPhase, string> = {
  docked: t({ en: "Docked", it: "Alla base" }),
  cleaning: t({ en: "Cleaning", it: "Pulisce" }),
  returning: t({ en: "Returning", it: "Rientra" }),
  paused: t({ en: "Paused", it: "In pausa" }),
  idle: t({ en: "Idle", it: "Fermo" }),
  error: t({ en: "Error", it: "Errore" }),
};

const washing = t({ en: "Washing the mops", it: "Lava i panni" });
const emptying = t({ en: "Emptying the dust", it: "Svuota la polvere" });
const recharging = t({ en: "Charging to continue", it: "Si ricarica per continuare" });

/** The states of `cleaningSettings.activity`. The others go by the phase they are part of. */
export const activityLabels: Record<string, string | undefined> = {
  sweeping: t({ en: "Vacuuming", it: "Aspira" }),
  mopping: t({ en: "Mopping", it: "Lava" }),
  sweeping_and_mopping: t({ en: "Vacuuming and mopping", it: "Aspira e lava" }),
  returning: phaseLabels.returning,
  returning_to_wash: t({ en: "Going to wash the mops", it: "Va a lavare i panni" }),
  returning_auto_empty: t({ en: "Going to empty the dust", it: "Va a svuotare la polvere" }),
  entering_dock: phaseLabels.returning,
  leaving_dock: t({ en: "Leaving the dock", it: "Esce dalla base" }),
  washing,
  // A step of every wash, for half a minute.
  clean_add_water: washing,
  drying: t({ en: "Drying the mops", it: "Asciuga i panni" }),
  auto_emptying: emptying,
  charging: t({ en: "Charging", it: "In carica" }),
  intelligent_recharging: recharging,
  smart_charging: recharging,
  building: t({ en: "Mapping the house", it: "Crea la mappa" }),
  upgrading: t({ en: "Updating", it: "Si aggiorna" }),
};
