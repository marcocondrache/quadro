"use client";

import { HeatingHouse } from "@/features/heating/heating-house";
import { HeatingLine } from "@/features/heating/heating-line";
import { HeatingRooms } from "@/features/heating/heating-rooms";
import { ZonePanel } from "@/features/heating/zone-panel";
import { PageHeader } from "@/layout/page-header";

export default function HeatingPage() {
  return (
    <section>
      <PageHeader title="Riscaldamento" status={<HeatingLine />} />
      <HeatingHouse />
      <ZonePanel />
      <HeatingRooms />
    </section>
  );
}
