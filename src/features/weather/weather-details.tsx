import { useOutsideTemperature } from "@/features/heating/heat-pump";
import { formatTime, formatWhole } from "@/lib/format";
import { useHassValue } from "@/lib/hass/hooks";
import { t } from "@/lib/i18n";
import { useWeatherEntity } from "./weather-entity";
import { compassPoint, formatPreciseTemperature, formatTemperature } from "./weather-format";

interface Reading {
  label: string;
  value: string;
  note?: string;
}

/** The readings the weather entity, the sun and the outside sensor have to give. */
export function WeatherDetails() {
  const readings = [...useProviderReadings(), ...useSunReadings(), ...useSensorReading()];
  if (readings.length === 0) {
    return null;
  }

  return (
    <section className="mt-8 md:max-w-4xl">
      <h2 className="text-title">{t({ en: "Details", it: "Dettagli" })}</h2>
      <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-6">
        {readings.map(({ label, value, note }) => (
          <div key={label}>
            <dt className="text-detail text-ink-muted">{label}</dt>
            <dd className="mt-1 text-title tabular-nums">
              {value}
              {note && <span className="ml-2 text-detail text-ink-muted">{note}</span>}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

function useProviderReadings(): Reading[] {
  const {
    wind_speed: speed,
    wind_speed_unit: speedUnit,
    wind_bearing: bearing,
    humidity,
    pressure,
    pressure_unit: pressureUnit,
    uv_index: uv,
  } = useWeatherEntity()?.attributes ?? {};
  const readings: Reading[] = [];

  if (typeof speed === "number" && typeof speedUnit === "string") {
    const value = [`${formatWhole(speed)} ${speedUnit}`, compassPoint(bearing)]
      .filter(Boolean)
      .join(" ");
    readings.push({ label: t({ en: "Wind", it: "Vento" }), value });
  }
  if (typeof humidity === "number") {
    readings.push({
      label: t({ en: "Humidity", it: "Umidità" }),
      value: `${formatWhole(humidity)}%`,
    });
  }
  if (typeof pressure === "number" && typeof pressureUnit === "string") {
    readings.push({
      label: t({ en: "Pressure", it: "Pressione" }),
      value: `${formatWhole(pressure)} ${pressureUnit}`,
    });
  }
  if (typeof uv === "number") {
    readings.push({ label: t({ en: "UV index", it: "Indice UV" }), value: formatWhole(uv) });
  }
  return readings;
}

function useSunReadings(): Reading[] {
  const rising = useHassValue(({ states }) => states["sun.sun"]?.attributes.next_rising);
  const setting = useHassValue(({ states }) => states["sun.sun"]?.attributes.next_setting);

  return [
    { label: t({ en: "Sunrise", it: "Alba" }), at: rising },
    { label: t({ en: "Sunset", it: "Tramonto" }), at: setting },
  ].flatMap(({ label, at }) =>
    typeof at === "string" ? [{ label, value: formatTime(Date.parse(at)) }] : [],
  );
}

function useSensorReading(): Reading[] {
  const measured = useOutsideTemperature();
  const provided: unknown = useWeatherEntity()?.attributes.temperature;
  if (measured === undefined) {
    return [];
  }

  const note =
    typeof provided === "number"
      ? t({
          en: `forecast ${formatTemperature(provided)}`,
          it: `meteo ${formatTemperature(provided)}`,
        })
      : undefined;
  return [
    {
      label: t({ en: "Home sensor", it: "Sensore di casa" }),
      value: formatPreciseTemperature(measured),
      note,
    },
  ];
}
