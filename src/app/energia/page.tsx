"use client";

import { EnergyReport } from "@/features/energy/energy-report";
import { PageHeader } from "@/layout/page-header";

export default function EnergyPage() {
  return (
    <section>
      <PageHeader title="Energia" />
      <EnergyReport />
    </section>
  );
}
