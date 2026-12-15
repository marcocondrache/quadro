"use client";

import { CleaningStatus } from "@/features/cleaning/cleaning-status";
import { CleaningView } from "@/features/cleaning/cleaning-view";
import { RobotSettingsLink } from "@/features/cleaning/robot-settings-link";
import { PageHeader } from "@/layout/page-header";
import { t } from "@/lib/i18n";
import { PageTransition } from "@/layout/page-transition";

export default function CleaningPage() {
  return (
    <PageTransition>
      <PageHeader
        title={t({ en: "Cleaning", it: "Pulizie" })}
        status={<CleaningStatus />}
        action={<RobotSettingsLink />}
      />
      <CleaningView />
    </PageTransition>
  );
}
