"use client";

import { Schedules } from "@/features/schedules/schedules";
import { PageTransition } from "@/layout/page-transition";

export default function SchedulesPage() {
  return (
    <PageTransition>
      <Schedules />
    </PageTransition>
  );
}
