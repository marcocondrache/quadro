"use client";

import { QuickControls } from "@/features/controls/quick-controls";
import { EnergyHouse } from "@/features/energy/energy-house";
import { OverviewNav } from "@/layout/app-nav";

export default function OverviewPage() {
  return (
    <section>
      <EnergyHouse />
      <QuickControls />
      <div className="-mx-5 mt-2 md:hidden">
        <OverviewNav />
      </div>
    </section>
  );
}
