import type { ReactNode } from "react";
import { ForegroundWeather } from "@/features/weather/foreground-weather";
import { Sky } from "@/features/weather/sky";
import { skyAt } from "@/features/weather/sky-position";
import { clearWeather, weatherOf } from "@/features/weather/weather-conditions";
import { useWeatherEntity } from "@/features/weather/weather-entity";
import { useEntity, useStatesArrived } from "@/lib/hass/hooks";

interface HouseSceneProps {
  dayImage: string;
  nightImage: string;
  width: number;
  height: number;
  /** SVG drawn over the artwork and the weather, in the pixels of the artwork. */
  lines: ReactNode;
  /** The callouts. */
  children: ReactNode;
}

/** Artwork of the house under the current sky and weather. */
export function HouseScene(props: HouseSceneProps) {
  const { dayImage, nightImage, width, height, lines, children } = props;
  const sun = useEntity("sun.sun");
  const sky = sun && skyAt(sun);
  const weatherEntity = useWeatherEntity();
  const weather = weatherEntity ? weatherOf(weatherEntity) : clearWeather;

  return (
    <div className="relative -mx-7 md:mx-0">
      {sky && <Sky sky={sky} weather={weather} />}
      <div className="relative" style={{ aspectRatio: width / height }}>
        <HouseImages dayImage={dayImage} nightImage={nightImage} daylight={sky?.daylight ?? 0} />
      </div>
      <ForegroundWeather weather={weather} />
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="absolute inset-0 size-full"
        aria-hidden="true"
      >
        {lines}
      </svg>
      <ul>{children}</ul>
    </div>
  );
}

interface HouseImagesProps {
  dayImage: string;
  nightImage: string;
  /** From 0 at night to 1 during the day. */
  daylight: number;
}

function HouseImages({ dayImage, nightImage, daylight }: HouseImagesProps) {
  // Until then nothing tells the day from the night, and the wrong house would load and flash.
  const known = useStatesArrived();
  if (!known) {
    return null;
  }

  return (
    <div className="absolute inset-0 transition-opacity duration-300 ease-out starting:opacity-0">
      {daylight < 1 && <img src={nightImage} alt="" className="absolute inset-0 size-full" />}
      {daylight > 0 && (
        <img
          src={dayImage}
          alt=""
          className="absolute inset-0 size-full"
          style={{ opacity: daylight }}
        />
      )}
    </div>
  );
}
