import { t } from "@/lib/i18n";

/** What the controls act on. Adjust it to the installation. */
export const controlsSettings = {
  gates: {
    pedestrian: "button.giardino_frontale_citofono_open_wicket_gate",
    driveway: "button.giardino_frontale_citofono_operate_vehicle_gate",
  },
  blind: "cover.camera_di_marco_veneziana",
  robot: "vacuum.l50s_pro_ultra",
  lights: [
    {
      label: t({ en: "Second bathroom", it: "Bagno secondario" }),
      entityId: "light.bagno_secondario_luce",
    },
    {
      label: t({ en: "Main bedroom", it: "Camera principale" }),
      entityId: "light.camera_principale_luce",
    },
    {
      label: t({ en: "Miriam's room", it: "Camera di Miriam" }),
      entityId: "light.camera_di_miriam_luce",
    },
    {
      label: t({ en: "Marco's room", it: "Camera di Marco" }),
      entityId: "light.camera_di_marco_luce",
    },
    {
      label: t({ en: "Marco's lamp", it: "Lampada di Marco" }),
      entityId: "light.camera_di_marco_lampada_da_terra",
    },
  ],
};
