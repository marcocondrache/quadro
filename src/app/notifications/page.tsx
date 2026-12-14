"use client";

import { NotificationsList } from "@/features/notifications/notifications-list";
import { PageHeader } from "@/layout/page-header";
import { t } from "@/lib/i18n";

export default function NotificationsPage() {
  return (
    <section>
      <PageHeader title={t({ en: "Notifications", it: "Avvisi" })} />
      <NotificationsList />
    </section>
  );
}
