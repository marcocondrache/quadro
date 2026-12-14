"use client";

import { CleaningStatus } from "@/features/cleaning/cleaning-status";
import { FanSpeed } from "@/features/cleaning/fan-speed";
import { Maintenance } from "@/features/cleaning/maintenance";
import { RobotCard } from "@/features/cleaning/robot-card";
import { RoomSwitches } from "@/features/cleaning/room-switches";
import { PageHeader } from "@/layout/page-header";
import { t } from "@/lib/i18n";
import { PageTransition } from "@/layout/page-transition";

export default function CleaningPage() {
  return (
    <PageTransition>
      <PageHeader title={t({ en: "Cleaning", it: "Pulizie" })} status={<CleaningStatus />} />
      <RobotCard className="-mx-5 mt-6 md:mx-0" />
      <FanSpeed />
      <RoomSwitches />
      <Maintenance />
    </PageTransition>
  );
}
