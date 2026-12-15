"use client";

import { RobotSettings } from "@/features/cleaning/robot-settings";
import { PageHeader } from "@/layout/page-header";
import { PageTransition } from "@/layout/page-transition";
import { t } from "@/lib/i18n";

export default function RobotSettingsPage() {
  return (
    <PageTransition>
      <PageHeader
        title={t({ en: "Robot settings", it: "Impostazioni del robot" })}
        back="/cleaning"
      />
      <RobotSettings />
    </PageTransition>
  );
}
