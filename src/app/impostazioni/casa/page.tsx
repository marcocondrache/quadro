"use client";

import { HomePlants } from "@/features/account/home-plants";
import { HouseStill } from "@/features/account/house-still";
import { PageHeader } from "@/layout/page-header";

export default function HomeInfoPage() {
  return (
    <section>
      <PageHeader title="La mia casa" back="/impostazioni" />
      <HouseStill />
      <HomePlants />
    </section>
  );
}
