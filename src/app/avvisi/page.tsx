"use client";

import { NotificationsList } from "@/features/notifications/notifications-list";
import { PageHeader } from "@/layout/page-header";

export default function NotificationsPage() {
  return (
    <section>
      <PageHeader title="Avvisi" />
      <NotificationsList />
    </section>
  );
}
