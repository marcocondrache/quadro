"use client";

import { HomePlants } from "@/features/account/home-plants";
import { HouseStill } from "@/features/account/house-still";
import { PageHeader } from "@/layout/page-header";
import { t } from "@/lib/i18n";

export default function HomeInfoPage() {
  return (
    <section>
      <PageHeader title={t({ en: "My home", it: "La mia casa" })} back="/settings" />
      <HouseStill />
      <HomePlants />
    </section>
  );
}
