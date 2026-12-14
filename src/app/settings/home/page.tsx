"use client";

import { HomePlants } from "@/features/account/home-plants";
import { HouseStill } from "@/features/account/house-still";
import { PageHeader } from "@/layout/page-header";
import { t } from "@/lib/i18n";
import { PageTransition } from "@/layout/page-transition";

export default function HomeInfoPage() {
  return (
    <PageTransition>
      <PageHeader title={t({ en: "My home", it: "La mia casa" })} back="/settings" />
      <HouseStill />
      <HomePlants />
    </PageTransition>
  );
}
