import { t } from "@/lib/i18n";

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
   * The rooms to choose from, for example
   * `{ label: t({ en: "Living room", it: "Soggiorno" }), areaId: "living_room" }`.
   * The robot's rooms must be mapped to these areas in the settings of the vacuum
   * entity in Home Assistant.
   */
  rooms: [] as Room[],

  /** For example "sensor.l50s_pro_ultra_main_brush_left". */
  consumables: [
    { label: t({ en: "Main brush", it: "Spazzola principale" }), entityId: "" },
    { label: t({ en: "Side brush", it: "Spazzola laterale" }), entityId: "" },
    { label: t({ en: "Filter", it: "Filtro" }), entityId: "" },
    { label: t({ en: "Mop pads", it: "Panni" }), entityId: "" },
  ] as Consumable[],

  /** The speeds of the Dreame integration. Others keep the name it gives them. */
  fanSpeedLabels: {
    silent: t({ en: "Quiet", it: "Quieta" }),
    standard: "Standard",
    strong: t({ en: "Strong", it: "Forte" }),
    turbo: "Turbo",
  } as Record<string, string | undefined>,

  /** The states of the error sensor. Others show the integration's description. */
  errorLabels: {
    brush: t({ en: "The main brush is stuck", it: "La spazzola principale è bloccata" }),
    side_brush: t({ en: "The side brush is stuck", it: "La spazzola laterale è bloccata" }),
    filter_blocked: t({ en: "The filter is clogged", it: "Il filtro è intasato" }),
    mop_pad: t({ en: "Check the mop pads", it: "Controlla i panni" }),
    bin_full: t({ en: "The dust bin is full", it: "Il contenitore della polvere è pieno" }),
    dust_bag_full: t({ en: "The dust bag is full", it: "Il sacchetto della polvere è pieno" }),
    robot_stuck: t({ en: "The robot is stuck", it: "Il robot è incastrato" }),
  } as Record<string, string | undefined>,
};
