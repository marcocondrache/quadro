"use client";

import { HeatingHouse } from "@/features/heating/heating-house";
import { HeatingLine } from "@/features/heating/heating-line";
import { HeatingRooms } from "@/features/heating/heating-rooms";
import { ZonePanel } from "@/features/heating/zone-panel";
import { PageHeader } from "@/layout/page-header";
import { t } from "@/lib/i18n";
import { PageTransition } from "@/layout/page-transition";

export default function HeatingPage() {
  return (
    <PageTransition>
      <PageHeader title={t({ en: "Heating", it: "Riscaldamento" })} status={<HeatingLine />} />
      <HeatingHouse />
      <ZonePanel />
      <HeatingRooms />
    </PageTransition>
  );
}
