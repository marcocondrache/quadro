"use client";

import { CleaningStatus } from "@/features/cleaning/cleaning-status";
import { FanSpeed } from "@/features/cleaning/fan-speed";
import { Maintenance } from "@/features/cleaning/maintenance";
import { RobotCard } from "@/features/cleaning/robot-card";
import { RoomSwitches } from "@/features/cleaning/room-switches";
import { PageHeader } from "@/layout/page-header";
import { t } from "@/lib/i18n";

export default function CleaningPage() {
  return (
    <section>
      <PageHeader title={t({ en: "Cleaning", it: "Pulizie" })} status={<CleaningStatus />} />
      <div className="md:max-w-4xl">
        <RobotCard className="-mx-5 mt-4 md:mx-0" />
        <FanSpeed />
        <RoomSwitches />
        <Maintenance />
      </div>
    </section>
  );
}
