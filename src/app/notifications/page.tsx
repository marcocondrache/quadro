"use client";

import { NotificationsList } from "@/features/notifications/notifications-list";
import { PageHeader } from "@/layout/page-header";
import { t } from "@/lib/i18n";
import { PageTransition } from "@/layout/page-transition";

export default function NotificationsPage() {
  return (
    <PageTransition>
      <PageHeader title={t({ en: "Notifications", it: "Avvisi" })} />
      <NotificationsList />
    </PageTransition>
  );
}
