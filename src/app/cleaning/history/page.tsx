"use client";

import { CleaningHistory } from "@/features/cleaning/cleaning-history";
import { PageHeader } from "@/layout/page-header";
import { PageTransition } from "@/layout/page-transition";
import { t } from "@/lib/i18n";

export default function CleaningHistoryPage() {
  return (
    <PageTransition>
      <PageHeader title={t({ en: "Cleaning history", it: "Storico pulizie" })} back="/cleaning" />
      <CleaningHistory />
    </PageTransition>
  );
}
