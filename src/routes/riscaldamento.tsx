import { createFileRoute } from "@tanstack/react-router";
import { HeatingHouse } from "@/features/heating/heating-house";
import { HeatingLine } from "@/features/heating/heating-line";
import { HeatingZones } from "@/features/heating/heating-zones";
import { PageHeader } from "@/layout/page-header";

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
