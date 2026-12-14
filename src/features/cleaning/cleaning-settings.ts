interface Room {
  label: string;
  /** The id of a Home Assistant area. */
  areaId: string;
}

interface Consumable {
  label: string;
  /** A sensor with the life left, in percent. */
  entityId: string;
}

/**
 * What the cleaning page reads besides `controlsSettings.robot`. Adjust it to the
 * installation: what is left empty is left out of the page.
 */
export const cleaningSettings = {
  /**
   * For example "sensor.l50s_pro_ultra_battery_level". While empty, the
   * `battery_level` attribute of the vacuum is read, which Home Assistant is dropping.
   */
  battery: "",
  /** Names the room being cleaned, for example "sensor.l50s_pro_ultra_current_room". */
  currentRoom: "",
  /** Says what stopped the robot, for example "sensor.l50s_pro_ultra_error". */
  error: "",

  /**
   * The rooms to choose from, for example `{ label: "Soggiorno", areaId: "soggiorno" }`.
   * The robot's rooms must be mapped to these areas in the settings of the vacuum
   * entity in Home Assistant.
   */
  rooms: [] as Room[],

  /** For example "sensor.l50s_pro_ultra_main_brush_left". */
  consumables: [
    { label: "Spazzola principale", entityId: "" },
    { label: "Spazzola laterale", entityId: "" },
    { label: "Filtro", entityId: "" },
    { label: "Panni", entityId: "" },
  ] as Consumable[],

  /** The speeds of the Dreame integration. Others keep the name it gives them. */
  fanSpeedLabels: {
    silent: "Quieta",
    standard: "Standard",
    strong: "Forte",
    turbo: "Turbo",
  } as Record<string, string | undefined>,

  /** The states of the error sensor. Others show the integration's description. */
  errorLabels: {
    brush: "La spazzola principale è bloccata",
    side_brush: "La spazzola laterale è bloccata",
    filter_blocked: "Il filtro è intasato",
    mop_pad: "Controlla i panni",
    bin_full: "Il contenitore della polvere è pieno",
    dust_bag_full: "Il sacchetto della polvere è pieno",
    robot_stuck: "Il robot è incastrato",
  } as Record<string, string | undefined>,
};
