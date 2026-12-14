"use client";

import { Suspense } from "react";
import { MediaStatus } from "@/features/media/media-status";
import { MediaView } from "@/features/media/media-view";
import { PageHeader } from "@/layout/page-header";
import { PageTransition } from "@/layout/page-transition";

export default function MediaPage() {
  return (
    <PageTransition>
      <PageHeader title="Media" status={<MediaStatus />} />
      {/* The selected player is in the address, which a static export reads only in the browser. */}
      <Suspense>
        <MediaView />
      </Suspense>
    </PageTransition>
  );
}
