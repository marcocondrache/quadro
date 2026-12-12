import { createFileRoute } from "@tanstack/react-router";
import { HeatingHouse } from "@/components/heating-house";
import { HeatingLine } from "@/components/heating-line";
import { HeatingZones } from "@/components/heating-zones";
import { PageHeader } from "@/components/page-header";

export const Route = createFileRoute("/riscaldamento")({ component: Heating });

function Heating() {
  return (
    <section>
      <PageHeader title="Riscaldamento" />
      <HeatingLine />
      <HeatingHouse />
      <HeatingZones />
    </section>
  );
}
