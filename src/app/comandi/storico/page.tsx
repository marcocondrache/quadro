"use client";

import { GateHistoryList } from "@/features/controls/gate-history-list";
import { PageHeader } from "@/layout/page-header";

export default function GateHistoryPage() {
  return (
    <section>
      <PageHeader title="Storico" back="/comandi" />
      <GateHistoryList />
    </section>
  );
}
