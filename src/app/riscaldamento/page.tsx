"use client";

import { HeatingHouse } from "@/features/heating/heating-house";
import { HeatingLine } from "@/features/heating/heating-line";
import { HeatingZones } from "@/features/heating/heating-zones";
import { PageHeader } from "@/layout/page-header";

export default function HeatingPage() {
  return (
    <section>
      <PageHeader title="Riscaldamento" />
      <HeatingLine />
      <HeatingHouse />
      <HeatingZones />
    </section>
  );
}
