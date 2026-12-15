import { type CSSProperties, type ReactNode, useState } from "react";
import { ForegroundWeather } from "@/features/weather/foreground-weather";
import { Sky } from "@/features/weather/sky";
import { skyAt } from "@/features/weather/sky-position";
import { clearWeather, weatherOf } from "@/features/weather/weather-conditions";
import { useWeatherEntity } from "@/features/weather/weather-entity";
import { useEntity, useStatesArrived } from "@/lib/hass/hooks";
import { useWideScreen } from "@/lib/use-wide-screen";

/** The part of the artwork that a scene shows, in its pixels. */
export interface Frame {
  left: number;
  top: number;
  width: number;
  height: number;
}

/**
 * On phones the house comes close and runs off the sides of the screen; on wide
 * screens it is whole. Each leaves room over the roof for the sky band and the
 * callouts, and under the house for the callouts.
 */
export interface Frames {
  phone: Frame;
  wide: Frame;
}

interface HouseSceneProps {
  dayImage: string;
  nightImage: string;
  artwork: { width: number; height: number };
  frames: Frames;
  /** SVG drawn over the artwork and the weather, in the pixels of the artwork. */
  lines: ReactNode;
  /** The callouts. */
  children: ReactNode;
}

/** Artwork of the house under the current sky and weather. */
export function HouseScene(props: HouseSceneProps) {
  const { dayImage, nightImage, artwork, frames, lines, children } = props;
  const frame = useWideScreen() ? frames.wide : frames.phone;
  const sun = useEntity("sun.sun");
  const sky = sun && skyAt(sun);
  const weatherEntity = useWeatherEntity();
  const weather = weatherEntity ? weatherOf(weatherEntity) : clearWeather;

  return (
    // The sky band, where the sun and the moon cross, has no text. On wide screens
    // the scene is never so tall that what follows it leaves the screen.
    <div
      className="relative -mx-7 aspect-(--frame-ratio) [--sky-band:2.25rem] md:mx-auto md:w-[min(100%,max(22rem,100dvh-12rem)*var(--frame-ratio))] md:[--sky-band:clamp(2.25rem,7cqw,3.5rem)]"
      style={{ "--frame-ratio": frame.width / frame.height } as CSSProperties}
    >
      {sky && <Sky sky={sky} weather={weather} />}
      <div className="pointer-events-none absolute" style={artworkPosition(artwork, frame)}>
        <HouseImages dayImage={dayImage} nightImage={nightImage} daylight={sky?.daylight ?? 0} />
        <ForegroundWeather weather={weather} />
        <svg
          viewBox={`0 0 ${artwork.width} ${artwork.height}`}
          className="absolute inset-0 size-full"
          aria-hidden="true"
        >
          {lines}
        </svg>
        <ul className="pointer-events-auto">{children}</ul>
      </div>
    </div>
  );
}

/** Lays the whole artwork so that its frame fills the scene, and tells the callouts where the frame ends. */
function artworkPosition(artwork: HouseSceneProps["artwork"], frame: Frame): CSSProperties {
  const percent = (part: number, whole: number) => `${(part / whole) * 100}%`;

  return {
    left: percent(-frame.left, frame.width),
    top: percent(-frame.top, frame.height),
    width: percent(artwork.width, frame.width),
    height: percent(artwork.height, frame.height),
    "--frame-top": percent(frame.top, artwork.height),
    "--frame-bottom": percent(frame.top + frame.height, artwork.height),
  } as CSSProperties;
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
    <>
      {daylight < 1 && <HouseImage src={nightImage} opacity={1} />}
      {daylight > 0 && <HouseImage src={dayImage} opacity={daylight} />}
    </>
  );
}

/** Fades in once it has loaded: any sooner, the fade would be over before there is a house to see. */
function HouseImage({ src, opacity }: { src: string; opacity: number }) {
  const [loaded, setLoaded] = useState(false);

  return (
    <img
      src={src}
      alt=""
      onLoad={() => setLoaded(true)}
      className="absolute inset-0 size-full transition-opacity duration-300 ease-out"
      style={{ opacity: loaded ? opacity : 0 }}
    />
  );
}
