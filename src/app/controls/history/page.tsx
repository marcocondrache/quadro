"use client";

import { GateHistoryList } from "@/features/controls/gate-history-list";
import { PageHeader } from "@/layout/page-header";
import { t } from "@/lib/i18n";

export default function GateHistoryPage() {
  return (
    <section>
      <PageHeader title={t({ en: "History", it: "Storico" })} back="/controls" />
      <GateHistoryList />
    </section>
  );
}
