"use client";

import { Maintenance } from "@/features/cleaning/maintenance";
import { Station } from "@/features/cleaning/station";
import { PageHeader } from "@/layout/page-header";
import { PageTransition } from "@/layout/page-transition";
import { t } from "@/lib/i18n";

export default function StationPage() {
  return (
    <PageTransition>
      <PageHeader
        title={t({ en: "Station and parts", it: "Stazione e ricambi" })}
        back="/cleaning"
      />
      <div className="mt-6 grid items-start gap-x-12 gap-y-8 @2xl:grid-cols-2">
        <Station />
        <Maintenance />
      </div>
    </PageTransition>
  );
}
