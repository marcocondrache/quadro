"use client";

import { CleaningHistory } from "@/features/cleaning/cleaning-history";
import { CleaningStatus } from "@/features/cleaning/cleaning-status";
import { Maintenance } from "@/features/cleaning/maintenance";
import { Program } from "@/features/cleaning/program";
import { RobotCard } from "@/features/cleaning/robot-card";
import { RobotMap } from "@/features/cleaning/robot-map";
import { RobotSettingsLink } from "@/features/cleaning/robot-settings-link";
import { RoomList } from "@/features/cleaning/room-list";
import { Station } from "@/features/cleaning/station";
import { PageHeader } from "@/layout/page-header";
import { t } from "@/lib/i18n";
import { PageTransition } from "@/layout/page-transition";

const gridClass = "mt-8 grid gap-x-12 gap-y-8 @2xl:grid-cols-2";

export default function CleaningPage() {
  return (
    <PageTransition>
      <PageHeader
        title={t({ en: "Cleaning", it: "Pulizie" })}
        status={<CleaningStatus />}
        action={<RobotSettingsLink />}
      />
      <RobotCard className="mt-6" />
      <div className={gridClass}>
        <RobotMap />
        <div className="space-y-8">
          <RoomList />
          <Program />
        </div>
      </div>
      <div className={gridClass}>
        <div className="space-y-8">
          <Station />
          <Maintenance />
        </div>
        <CleaningHistory />
      </div>
    </PageTransition>
  );
}
