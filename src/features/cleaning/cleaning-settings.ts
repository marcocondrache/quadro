import { t } from "@/lib/i18n";

/** A `select` of the robot, with the names of its options. Others keep their own. */
export interface RobotChoice {
  label: string;
  entityId: string;
  options: Record<string, string | undefined>;
}

export interface Floor {
  /** The name of its map in the robot, also an option of `floor`. */
  id: string;
  label: string;
  /** A camera with its saved map. */
  map: string;
}

export interface Consumable {
  label: string;
  /** A sensor with the life left, in percent. */
  entityId: string;
  /** A sensor with the hours left. */
  hoursLeft?: string;
  /** The button that counts from 100% again. */
  reset?: string;
  /** Set for what is cleaned rather than replaced. */
  washable?: boolean;
}

interface StationPart {
  entityId: string;
  /** What to do about each state that needs a hand. */
  problems: Record<string, string | undefined>;
}

const standard = t({ en: "Standard", it: "Standard" });
const vacuumAndMop = t({ en: "Vacuum and mop", it: "Aspira e lava" });
const vacuumThenMop = t({ en: "Vacuum, then mop", it: "Aspira, poi lava" });

const refillWater = t({
  en: "Refill the clean water tank",
  it: "Riempi il serbatoio dell'acqua pulita",
});
const missingCleanTank = t({
  en: "Put the clean water tank back",
  it: "Rimetti il serbatoio dell'acqua pulita",
});

/**
 * What the cleaning pages read besides `controlsSettings.robot`, named as the Dreame
 * integration does. Adjust it to the installation: what is left empty, or what the robot
 * doesn't report, is left out of the page.
 */
export const cleaningSettings = {
  /** What the robot is doing, in more detail than the vacuum entity. */
  activity: "sensor.l50s_pro_ultra_state",
  battery: "sensor.l50s_pro_ultra_battery_level",
  currentRoom: "sensor.l50s_pro_ultra_current_room",
  error: "sensor.l50s_pro_ultra_error",
  cleaningProgress: "sensor.l50s_pro_ultra_cleaning_progress",
  dryingProgress: "sensor.l50s_pro_ultra_drying_progress",
  dryingMinutesLeft: "sensor.l50s_pro_ultra_drying_left",

  /** Where the robot is, and what it cleaned so far. */
  map: "camera.l50s_pro_ultra_map",
  /** Tells the robot which floor it was carried to. */
  floor: "select.l50s_pro_ultra_selected_map",
  floors: [
    {
      id: "Map 1",
      label: t({ en: "Ground floor", it: "Piano terra" }),
      map: "camera.l50s_pro_ultra_map_1",
    },
    {
      id: "Map 2",
      label: t({ en: "First floor", it: "Primo piano" }),
      map: "camera.l50s_pro_ultra_map_2",
    },
  ] as Floor[],

  /** The names the robot gives to rooms. A number after one, as in "Hallway 2", is kept. */
  roomLabels: {
    "Living Room": t({ en: "Living room", it: "Soggiorno" }),
    "Master Bedroom": t({ en: "Bedroom", it: "Camera" }),
    "Secondary Bedroom": t({ en: "Second bedroom", it: "Cameretta" }),
    Study: t({ en: "Study", it: "Studio" }),
    Kitchen: t({ en: "Kitchen", it: "Cucina" }),
    "Dining Room": t({ en: "Dining room", it: "Sala da pranzo" }),
    Bathroom: t({ en: "Bathroom", it: "Bagno" }),
    Balcony: t({ en: "Balcony", it: "Balcone" }),
    Hallway: t({ en: "Hallway", it: "Corridoio" }),
    Corridor: t({ en: "Hallway", it: "Corridoio" }),
    "Utility Room": t({ en: "Utility room", it: "Ripostiglio" }),
    Closet: t({ en: "Closet", it: "Cabina armadio" }),
    Office: t({ en: "Office", it: "Ufficio" }),
  } as Record<string, string | undefined>,

  /** How much the robot decides by itself. */
  program: {
    label: t({ en: "Program", it: "Programma" }),
    entityId: "select.l50s_pro_ultra_cleangenius",
    options: {
      off: t({ en: "Manual", it: "Manuale" }),
      routine_cleaning: t({ en: "Routine", it: "Ordinaria" }),
      deep_cleaning: t({ en: "Deep", it: "Profonda" }),
    },
  } as RobotChoice,

  /** The robot offers only the modes and the levels its program leaves open. */
  modes: [
    {
      label: t({ en: "Mode", it: "Modalità" }),
      entityId: "select.l50s_pro_ultra_cleangenius_mode",
      options: { vacuum_and_mop: vacuumAndMop, mop_after_vacuum: vacuumThenMop },
    },
    {
      label: t({ en: "Mode", it: "Modalità" }),
      entityId: "select.l50s_pro_ultra_cleaning_mode",
      options: {
        sweeping: t({ en: "Vacuum only", it: "Aspira e basta" }),
        mopping: t({ en: "Mop only", it: "Lava e basta" }),
        sweeping_and_mopping: vacuumAndMop,
        mopping_after_sweeping: vacuumThenMop,
      },
    },
  ] as RobotChoice[],

  /** From the lowest to the highest. */
  levels: [
    {
      label: t({ en: "Suction", it: "Potenza" }),
      entityId: "select.l50s_pro_ultra_suction_level",
      options: {
        quiet: t({ en: "Quiet", it: "Silenziosa" }),
        standard,
        strong: t({ en: "Strong", it: "Forte" }),
        turbo: "Turbo",
      },
    },
    {
      label: t({ en: "Mops", it: "Panni" }),
      entityId: "select.l50s_pro_ultra_mop_pad_humidity",
      options: {
        slightly_dry: t({ en: "Slightly damp", it: "Poco umidi" }),
        moist: t({ en: "Damp", it: "Umidi" }),
        wet: t({ en: "Wet", it: "Bagnati" }),
      },
    },
    {
      label: t({ en: "Route", it: "Percorso" }),
      entityId: "select.l50s_pro_ultra_cleaning_route",
      options: {
        quick: t({ en: "Quick", it: "Rapido" }),
        standard,
        intensive: t({ en: "Intensive", it: "Intensivo" }),
        deep: t({ en: "Deep", it: "Profondo" }),
      },
    },
  ] as RobotChoice[],

  /** The buttons of the station, which also stop what they started. */
  station: {
    washMops: "button.l50s_pro_ultra_self_clean",
    dryMops: "button.l50s_pro_ultra_manual_drying",
    emptyDust: "button.l50s_pro_ultra_start_auto_empty",
  },

  stationParts: [
    {
      entityId: "sensor.l50s_pro_ultra_low_water_warning",
      problems: {
        low_water: refillWater,
        no_water_left: refillWater,
        no_water_left_after_clean: refillWater,
        no_water_for_clean: refillWater,
        tank_not_installed: missingCleanTank,
      },
    },
    {
      entityId: "sensor.l50s_pro_ultra_clean_water_tank_status",
      problems: { low_water: refillWater, not_installed: missingCleanTank },
    },
    {
      entityId: "sensor.l50s_pro_ultra_dirty_water_tank_status",
      problems: {
        not_installed_or_full: t({
          en: "Empty the dirty water tank and put it back",
          it: "Svuota il serbatoio dell'acqua sporca e rimettilo",
        }),
      },
    },
    {
      entityId: "sensor.l50s_pro_ultra_dust_bag_status",
      problems: {
        not_installed: t({ en: "Put in a dust bag", it: "Metti un sacchetto della polvere" }),
        check: t({ en: "Check the dust bag", it: "Controlla il sacchetto della polvere" }),
      },
    },
    {
      entityId: "sensor.l50s_pro_ultra_detergent_status",
      problems: { low_detergent: t({ en: "Refill the detergent", it: "Aggiungi il detersivo" }) },
    },
  ] as StationPart[],

  /** Its attributes list the last cleanings. */
  history: "sensor.l50s_pro_ultra_cleaning_history",
  totals: {
    cleanings: "sensor.l50s_pro_ultra_cleaning_count",
    area: "sensor.l50s_pro_ultra_total_cleaned_area",
    minutes: "sensor.l50s_pro_ultra_total_cleaning_time",
  },

  consumables: [
    {
      label: t({ en: "Main brush", it: "Spazzola principale" }),
      entityId: "sensor.l50s_pro_ultra_main_brush_left",
      hoursLeft: "sensor.l50s_pro_ultra_main_brush_time_left",
      reset: "button.l50s_pro_ultra_reset_main_brush",
    },
    {
      label: t({ en: "Side brush", it: "Spazzola laterale" }),
      entityId: "sensor.l50s_pro_ultra_side_brush_left",
      hoursLeft: "sensor.l50s_pro_ultra_side_brush_time_left",
      reset: "button.l50s_pro_ultra_reset_side_brush",
    },
    {
      label: t({ en: "Filter", it: "Filtro" }),
      entityId: "sensor.l50s_pro_ultra_filter_left",
      hoursLeft: "sensor.l50s_pro_ultra_filter_time_left",
      reset: "button.l50s_pro_ultra_reset_filter",
    },
    {
      label: t({ en: "Sensors", it: "Sensori" }),
      entityId: "sensor.l50s_pro_ultra_sensor_dirty_left",
      hoursLeft: "sensor.l50s_pro_ultra_sensor_dirty_time_left",
      reset: "button.l50s_pro_ultra_reset_sensor",
      washable: true,
    },
    {
      label: t({ en: "Wheels", it: "Ruote" }),
      entityId: "sensor.l50s_pro_ultra_wheel_dirty_left",
      hoursLeft: "sensor.l50s_pro_ultra_wheel_dirty_time_left",
      reset: "button.l50s_pro_ultra_reset_wheel",
      washable: true,
    },
  ] as Consumable[],

  /** The `switch`es of the robot's own settings. */
  switches: [
    {
      label: t({ en: "Do not disturb", it: "Non disturbare" }),
      detail: t({
        en: "At night it doesn't resume or empty the dust",
        it: "Di notte non riprende a pulire e non svuota la polvere",
      }),
      entityId: "switch.l50s_pro_ultra_dnd",
    },
    {
      label: t({ en: "Resume after charging", it: "Riprendi dopo la ricarica" }),
      detail: t({
        en: "Finishes a cleaning that the battery cut short",
        it: "Finisce la pulizia interrotta dalla batteria",
      }),
      entityId: "switch.l50s_pro_ultra_resume_cleaning",
    },
    {
      label: t({ en: "Boost on carpets", it: "Più potenza sui tappeti" }),
      entityId: "switch.l50s_pro_ultra_carpet_boost",
    },
    {
      label: t({ en: "Child lock", it: "Blocco bambini" }),
      detail: t({ en: "Turns off the robot's buttons", it: "Disattiva i tasti del robot" }),
      entityId: "switch.l50s_pro_ultra_child_lock",
    },
  ],

  stationSwitches: [
    {
      label: t({ en: "Dry the mops after cleaning", it: "Asciuga i panni dopo la pulizia" }),
      entityId: "switch.l50s_pro_ultra_auto_drying",
    },
  ],

  stationChoices: [
    {
      label: t({ en: "Drying time", it: "Durata asciugatura" }),
      entityId: "select.l50s_pro_ultra_drying_time",
      options: { "2h": "2 h", "3h": "3 h", "4h": "4 h" },
    },
    {
      label: t({ en: "Empty the dust", it: "Svuota la polvere" }),
      entityId: "select.l50s_pro_ultra_auto_empty_mode",
      options: {
        off: t({ en: "Never", it: "Mai" }),
        low_frequency: t({ en: "Rarely", it: "Di rado" }),
        standard: t({ en: "Normally", it: "Normalmente" }),
        high_frequency: t({ en: "Often", it: "Spesso" }),
      },
    },
    {
      label: t({ en: "Charge up to", it: "Carica fino a" }),
      entityId: "select.l50s_pro_ultra_battery_charge_level",
      options: {},
    },
  ] as RobotChoice[],

  /** The states of the error sensor. Others show the integration's description. */
  errorLabels: {
    brush: t({ en: "The main brush is stuck", it: "La spazzola principale è bloccata" }),
    side_brush: t({ en: "The side brush is stuck", it: "La spazzola laterale è bloccata" }),
    filter_blocked: t({ en: "The filter is clogged", it: "Il filtro è intasato" }),
    mop_pad: t({ en: "Check the mop pads", it: "Controlla i panni" }),
    bin_full: t({ en: "The dust bin is full", it: "Il contenitore della polvere è pieno" }),
    dust_bag_full: t({ en: "The dust bag is full", it: "Il sacchetto della polvere è pieno" }),
    robot_stuck: t({ en: "The robot is stuck", it: "Il robot è incastrato" }),
    battery_low: t({ en: "The battery is low", it: "La batteria è quasi scarica" }),
    low_battery_turn_off: t({
      en: "The robot turned off: the battery is flat",
      it: "Il robot si è spento: la batteria è scarica",
    }),
  } as Record<string, string | undefined>,
};
