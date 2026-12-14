"use client";

import { EnergyReport } from "@/features/energy/energy-report";
import { PageHeader } from "@/layout/page-header";
import { t } from "@/lib/i18n";
import { PageTransition } from "@/layout/page-transition";

export default function EnergyPage() {
  return (
    <PageTransition>
      <PageHeader title={t({ en: "Energy", it: "Energia" })} />
      <EnergyReport />
    </PageTransition>
  );
}
