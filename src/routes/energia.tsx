import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/layout/page-header";
import { SolarTotal } from "@/features/energy/solar-total";

export const Route = createFileRoute("/energia")({ component: Energy });

function Energy() {
  return (
    <section>
      <PageHeader title="Energia" />
      <SolarTotal />
    </section>
  );
}
