"use client";

import { GateHistoryList } from "@/features/controls/gate-history-list";
import { PageHeader } from "@/layout/page-header";
import { t } from "@/lib/i18n";
import { PageTransition } from "@/layout/page-transition";

export default function GateHistoryPage() {
  return (
    <PageTransition>
      <PageHeader title={t({ en: "History", it: "Storico" })} back="/controls" />
      <GateHistoryList />
    </PageTransition>
  );
}
