"use client";

import { Suspense } from "react";
import { MediaStatus } from "@/features/media/media-status";
import { MediaView } from "@/features/media/media-view";
import { PageHeader } from "@/layout/page-header";

export default function MediaPage() {
  return (
    <section>
      <PageHeader title="Media" status={<MediaStatus />} />
      {/* The selected player is in the address, which a static export reads only in the browser. */}
      <Suspense>
        <MediaView />
      </Suspense>
    </section>
  );
}
