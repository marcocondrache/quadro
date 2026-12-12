import {
  BatteryVerticalFullIcon,
  HouseIcon,
  type Icon,
  PlugIcon,
  SolarPanelIcon,
} from "@phosphor-icons/react";
import type { EnergyNode } from "./energy-entities";

/** How every view of the energy names and draws the nodes. */
export const energyNodes: Record<EnergyNode, { label: string; color: string; icon: Icon }> = {
  solar: { label: "Solare", color: "var(--color-solar)", icon: SolarPanelIcon },
  home: { label: "Casa", color: "var(--color-accent)", icon: HouseIcon },
  battery: { label: "Batterie", color: "var(--color-battery)", icon: BatteryVerticalFullIcon },
  grid: { label: "Rete", color: "var(--color-grid)", icon: PlugIcon },
};
