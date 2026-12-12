/** What the controls act on. Adjust it to the installation. */
export const controlsSettings = {
  gates: {
    pedestrian: "button.giardino_frontale_citofono_open_wicket_gate",
    driveway: "button.giardino_frontale_citofono_operate_vehicle_gate",
  },
  intercom: {
    camera: "camera.giardino_frontale_citofono",
    doorbell: "binary_sensor.giardino_frontale_citofono_doorbell",
  },
  blind: "cover.camera_di_marco_veneziana",
  robot: "vacuum.l50s_pro_ultra",
  lights: [
    { label: "Bagno secondario", entityId: "light.bagno_secondario_luce" },
    { label: "Camera principale", entityId: "light.camera_principale_luce" },
    { label: "Camera di Miriam", entityId: "light.camera_di_miriam_luce" },
    { label: "Camera di Marco", entityId: "light.camera_di_marco_luce" },
    { label: "Lampada di Marco", entityId: "light.camera_di_marco_lampada_da_terra" },
  ],
};
