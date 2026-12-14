"use client";

import { ControlsHouse } from "@/features/controls/controls-house";
import { HouseControls } from "@/features/controls/house-controls";
import { LightSwitches } from "@/features/controls/light-switches";
import { PageHeader } from "@/layout/page-header";

export default function ControlsPage() {
  return (
    <section>
      <PageHeader title="Comandi" />
      <ControlsHouse />
      <HouseControls />
      <LightSwitches />
    </section>
  );
}
