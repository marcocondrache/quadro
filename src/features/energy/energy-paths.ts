/** What the meters of the inverter counted, in kW or in kWh. */
export interface EnergyMeters {
  solar: number;
  fromBattery: number;
  toBattery: number;
  fromGrid: number;
  toGrid: number;
}

/** The same energy, from each source to each use. */
export interface EnergyPaths {
  solarToHome: number;
  solarToBattery: number;
  solarToGrid: number;
  batteryToHome: number;
  batteryToGrid: number;
  gridToHome: number;
  gridToBattery: number;
}

export const noMeters: EnergyMeters = {
  solar: 0,
  fromBattery: 0,
  toBattery: 0,
  fromGrid: 0,
  toGrid: 0,
};

export const noPaths: EnergyPaths = tracePaths(noMeters);

/**
 * The meters count what enters and leaves, not where it goes. Like the Energy
 * dashboard, this takes what is exported or stored from the sun first, and gives
 * the house everything that is left.
 */
export function tracePaths(meters: EnergyMeters): EnergyPaths {
  const { solar, fromBattery, toBattery, fromGrid, toGrid } = meters;
  const solarToGrid = Math.min(solar, toGrid);
  const batteryToGrid = Math.min(fromBattery, toGrid - solarToGrid);
  const solarToBattery = Math.min(solar - solarToGrid, toBattery);
  const gridToBattery = Math.min(fromGrid, toBattery - solarToBattery);

  return {
    solarToHome: solar - solarToGrid - solarToBattery,
    solarToBattery,
    solarToGrid,
    batteryToHome: fromBattery - batteryToGrid,
    batteryToGrid,
    gridToHome: fromGrid - gridToBattery,
    gridToBattery,
  };
}

export function addPaths(a: EnergyPaths, b: EnergyPaths): EnergyPaths {
  return {
    solarToHome: a.solarToHome + b.solarToHome,
    solarToBattery: a.solarToBattery + b.solarToBattery,
    solarToGrid: a.solarToGrid + b.solarToGrid,
    batteryToHome: a.batteryToHome + b.batteryToHome,
    batteryToGrid: a.batteryToGrid + b.batteryToGrid,
    gridToHome: a.gridToHome + b.gridToHome,
    gridToBattery: a.gridToBattery + b.gridToBattery,
  };
}
