import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/page-header";
import { SolarTotal } from "@/components/solar-total";

export const Route = createFileRoute("/energia")({ component: Energy });

function Energy() {
  return (
    <section>
      <PageHeader title="Energia" />
      <SolarTotal />
    </section>
  );
}
