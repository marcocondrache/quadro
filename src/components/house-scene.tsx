import type { ReactNode } from "react";
import { useEntity } from "@/lib/hass/hooks";
import { useWeatherEntity } from "@/lib/hass/weather";
import { ForegroundWeather } from "./foreground-weather";
import { Sky } from "./sky";
import { skyAt } from "./sky-position";
import { clearWeather, weatherOf } from "./weather-conditions";

interface HouseSceneProps {
  dayImage: string;
  nightImage: string;
  width: number;
  height: number;
  /** Drawn over the artwork and the weather. */
  children: ReactNode;
}

/** Artwork of the house under the current sky and weather. */
export function HouseScene({ dayImage, nightImage, width, height, children }: HouseSceneProps) {
  const sun = useEntity("sun.sun");
  const sky = sun && skyAt(sun);
  const daylight = sky?.daylight ?? 0;
  const weatherEntity = useWeatherEntity();
  const weather = weatherEntity ? weatherOf(weatherEntity) : clearWeather;

  return (
    <div className="relative -mx-7 md:mx-0 md:max-w-4xl">
      {sky && <Sky sky={sky} weather={weather} />}
      <div className="relative" style={{ aspectRatio: width / height }}>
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
      <ForegroundWeather weather={weather} />
      {children}
    </div>
  );
}
