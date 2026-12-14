import {
  BatteryVerticalFullIcon,
  HouseIcon,
  type Icon,
  PlugIcon,
  SolarPanelIcon,
} from "@phosphor-icons/react";
import { t } from "@/lib/i18n";
import type { EnergyNode } from "./energy-entities";

/** How every view of the energy names and draws the nodes. */
export const energyNodes: Record<EnergyNode, { label: string; color: string; icon: Icon }> = {
  solar: {
    label: t({ en: "Solar", it: "Solare" }),
    color: "var(--color-solar)",
    icon: SolarPanelIcon,
  },
  home: { label: t({ en: "Home", it: "Casa" }), color: "var(--color-accent)", icon: HouseIcon },
  battery: {
    label: t({ en: "Battery", it: "Batterie" }),
    color: "var(--color-battery)",
    icon: BatteryVerticalFullIcon,
  },
  grid: { label: t({ en: "Grid", it: "Rete" }), color: "var(--color-grid)", icon: PlugIcon },
};
