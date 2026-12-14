"use client";

import { EnergyReport } from "@/features/energy/energy-report";
import { PageHeader } from "@/layout/page-header";
import { t } from "@/lib/i18n";

export default function EnergyPage() {
  return (
    <section>
      <PageHeader title={t({ en: "Energy", it: "Energia" })} />
      <EnergyReport />
    </section>
  );
}
