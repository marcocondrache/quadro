/** What the heating page reads and assumes. Adjust it to the installation. */
export const heatingSettings = {
  entities: {
    /** The outdoor unit, measured on its own circuit. */
    power: "sensor.quadro_pompa_di_calore_power",
    energyToday: "sensor.quadro_pompa_di_calore_today_energy",
    outsideTemperature: "sensor.esterno_sensore_temperature",
    /** They open the circuits of the floor. */
    thermostats: [
      "climate.soggiorno_termostato",
      "climate.bagno_primario_termostato",
      "climate.bagno_secondario_termostato",
      "climate.camera_principale_termostato",
    ],
    zones: [
      { label: "Piano terra", entityId: "climate.riscaldamento_piano_terra" },
      { label: "Primo piano", entityId: "climate.riscaldamento_primo_piano" },
    ],
  },

  /** The outdoor unit takes 8 to 20 W on standby and at least 200 W with the compressor. */
  compressorWatts: 200,

  /**
   * When the heat pump charges the hot water tank, which stops the floor. No sensor
   * says so: these hours come from the runs in which the power climbs to 2-3 kW.
   */
  tankHours: { from: "09:55", until: "12:00" },

  /** The codes are those of the parameters in the menu of the heat pump. */
  curve: {
    /** CP210, or the room setpoint while CP210 is left at 15. In °C. */
    base: 20,
    /** CP230: how many degrees the water gains for each degree less outside. */
    slope: 0.3,
    /** CP000, in °C. */
    maximum: 38,
  },
};
