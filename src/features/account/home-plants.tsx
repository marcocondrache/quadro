import { useQuery } from "@tanstack/react-query";
import { Section } from "@/components/section";
import { useConnection } from "@/lib/hass/hooks";
import { t } from "@/lib/i18n";
import { HeatPumpCard } from "./heat-pump-card";
import { PlantCard, type PlantReading } from "./plant-card";
import { fetchRegistries, plantDevices, type Device } from "./plant-devices";
import { useUsedEntities } from "./used-entities";

/** "My systems": what Home Assistant knows about the devices quadro reads. */
export function HomePlants() {
  const used = useUsedEntities();
  const connection = useConnection();
  const { data: registries } = useQuery({
    queryKey: ["registries"],
    queryFn: () => fetchRegistries(connection),
  });
  const found = registries ? plantDevices(used, registries) : [];
  const energy = found.filter(({ plant }) => plant === "energy");
  const others = found.filter(({ plant }) => plant !== "energy");

  return (
    <Section title={t({ en: "My systems", it: "I miei impianti" })} className="mt-8">
      <ul className="-mx-3 mt-4 grid gap-4 md:mx-0 @2xl:grid-cols-2">
        {energy.map(({ device }) => (
          <DeviceCard key={device.id} device={device} />
        ))}
        <li>
          <HeatPumpCard />
        </li>
        {others.map(({ device }) => (
          <DeviceCard key={device.id} device={device} />
        ))}
      </ul>
    </Section>
  );
}

function DeviceCard({ device }: { device: Device }) {
  const readings: PlantReading[] = [];
  if (device.manufacturer) {
    readings.push({
      label: t({ en: "Manufacturer", it: "Produttore" }),
      value: device.manufacturer,
    });
  }
  if (device.sw_version) {
    readings.push({ label: "Firmware", value: device.sw_version });
  }

  return (
    <li>
      <PlantCard
        name={device.name_by_user || device.name || t({ en: "Device", it: "Dispositivo" })}
        model={device.model ?? undefined}
        readings={readings}
      />
    </li>
  );
}
