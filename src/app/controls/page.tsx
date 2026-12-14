"use client";

import { ControlsHouse } from "@/features/controls/controls-house";
import { HistoryLink } from "@/features/controls/history-link";
import { HouseControls } from "@/features/controls/house-controls";
import { LightSwitches } from "@/features/controls/light-switches";
import { PageHeader } from "@/layout/page-header";
import { t } from "@/lib/i18n";
import { PageTransition } from "@/layout/page-transition";

export default function ControlsPage() {
  return (
    <PageTransition>
      <PageHeader title={t({ en: "Controls", it: "Comandi" })} action={<HistoryLink />} />
      <ControlsHouse />
      <HouseControls />
      <LightSwitches />
    </PageTransition>
  );
}
