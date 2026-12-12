import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/layout/page-header";
import { EnergyReport } from "@/features/energy/energy-report";

export const Route = createFileRoute("/energia")({ component: Energy });

function Energy() {
  return (
    <section>
      <PageHeader title="Energia" />
      <EnergyReport />
    </section>
  );
}
