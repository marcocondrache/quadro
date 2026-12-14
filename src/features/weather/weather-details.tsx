import {
  CloudIcon,
  DropHalfIcon,
  DropIcon,
  EyeIcon,
  GaugeIcon,
  HouseLineIcon,
  type Icon,
  SunHorizonIcon,
  SunIcon,
  WindIcon,
} from "@phosphor-icons/react";
import { useOutsideTemperature } from "@/features/heating/heat-pump";
import { formatTime, formatWhole } from "@/lib/format";
import { useHassValue } from "@/lib/hass/hooks";
import { t } from "@/lib/i18n";
import { useWeatherEntity } from "./weather-entity";
import { compassPoint, formatPreciseTemperature, formatTemperature } from "./weather-format";
import { WeatherSection } from "./weather-section";

interface Reading {
  icon: Icon;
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
    <WeatherSection title={t({ en: "Details", it: "Dettagli" })}>
      <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-6 @lg:grid-cols-3">
        {readings.map(({ icon: ReadingIcon, label, value, note }) => (
          <div key={label} className="flex items-start gap-3">
            <ReadingIcon
              weight="fill"
              className="size-6 shrink-0 text-ink-muted"
              aria-hidden="true"
            />
            <div className="flex min-w-0 flex-col-reverse">
              <dt className="text-detail text-ink-muted">{label}</dt>
              <dd className="text-subtitle tabular-nums">
                {value}
                {note && <span className="ml-2 text-detail text-ink-muted">{note}</span>}
              </dd>
            </div>
          </div>
        ))}
      </dl>
    </WeatherSection>
  );
}

function number(value: unknown): number | undefined {
  return typeof value === "number" ? value : undefined;
}

function text(value: unknown): string | undefined {
  return typeof value === "string" ? value : undefined;
}

function uvLevel(index: number): string {
  if (index < 3) {
    return t({ en: "low", it: "basso" });
  }
  if (index < 6) {
    return t({ en: "moderate", it: "moderato" });
  }
  if (index < 8) {
    return t({ en: "high", it: "alto" });
  }
  return index < 11
    ? t({ en: "very high", it: "molto alto" })
    : t({ en: "extreme", it: "estremo" });
}

function useProviderReadings(): Reading[] {
  const attributes = useWeatherEntity()?.attributes ?? {};
  const speed = number(attributes.wind_speed);
  const gusts = number(attributes.wind_gust_speed);
  const speedUnit = text(attributes.wind_speed_unit);
  const humidity = number(attributes.humidity);
  const dewPoint = number(attributes.dew_point);
  const pressure = number(attributes.pressure);
  const pressureUnit = text(attributes.pressure_unit);
  const uv = number(attributes.uv_index);
  const clouds = number(attributes.cloud_coverage);
  const visibility = number(attributes.visibility);
  const visibilityUnit = text(attributes.visibility_unit);
  const readings: Reading[] = [];

  if (speed !== undefined && speedUnit) {
    readings.push({
      icon: WindIcon,
      label: t({ en: "Wind", it: "Vento" }),
      value: [`${formatWhole(speed)} ${speedUnit}`, compassPoint(attributes.wind_bearing)]
        .filter(Boolean)
        .join(" "),
      note:
        gusts === undefined
          ? undefined
          : t({ en: `gusts ${formatWhole(gusts)}`, it: `raffiche ${formatWhole(gusts)}` }),
    });
  }
  if (humidity !== undefined) {
    readings.push({
      icon: DropIcon,
      label: t({ en: "Humidity", it: "Umidità" }),
      value: `${formatWhole(humidity)}%`,
    });
  }
  if (dewPoint !== undefined) {
    readings.push({
      icon: DropHalfIcon,
      label: t({ en: "Dew point", it: "Punto di rugiada" }),
      value: formatTemperature(dewPoint),
    });
  }
  if (pressure !== undefined && pressureUnit) {
    readings.push({
      icon: GaugeIcon,
      label: t({ en: "Pressure", it: "Pressione" }),
      value: `${formatWhole(pressure)} ${pressureUnit}`,
    });
  }
  if (uv !== undefined) {
    readings.push({
      icon: SunIcon,
      label: t({ en: "UV index", it: "Indice UV" }),
      value: formatWhole(uv),
      note: uvLevel(uv),
    });
  }
  if (clouds !== undefined) {
    readings.push({
      icon: CloudIcon,
      label: t({ en: "Cloud cover", it: "Copertura nuvolosa" }),
      value: `${formatWhole(clouds)}%`,
    });
  }
  if (visibility !== undefined && visibilityUnit) {
    readings.push({
      icon: EyeIcon,
      label: t({ en: "Visibility", it: "Visibilità" }),
      value: `${formatWhole(visibility)} ${visibilityUnit}`,
    });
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
    typeof at === "string"
      ? [{ icon: SunHorizonIcon, label, value: formatTime(Date.parse(at)) }]
      : [],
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
      icon: HouseLineIcon,
      label: t({ en: "Home sensor", it: "Sensore di casa" }),
      value: formatPreciseTemperature(measured),
      note,
    },
  ];
}
