import clouds from "@/assets/clouds.webp";
import { MovingTiles } from "./moving-tiles";
import type { SkyState } from "./sky-position";
import type { Weather } from "./weather-conditions";

const skyArea = "absolute -inset-x-[55%] -top-60 bottom-[36%] -z-10";

/** Down the middle of the sky band, between the title of the page and the callouts. */
const pathTop = "var(--sky-band) / 2";
const horizon = "46%";

const fromAbove = "bg-[radial-gradient(50%_100%_at_50%_0%,currentColor_25%,transparent)]";
const alongHorizon = "bg-[radial-gradient(42%_36%_at_50%_64%,currentColor,transparent)]";

/** The sky behind the house. It reaches past the picture and fades into the page. */
export function Sky({ sky, weather }: { sky: SkyState; weather: Weather }) {
  const { daylight, dusk, body, x, height, visibility, moonPhase } = sky;
  // Few clouds leave the sky blue, then it turns grey and hides the sun.
  const overcast = Math.max(0, (weather.clouds - 0.4) / 0.6);

  return (
    <div aria-hidden="true">
      <SkyLayer className={`text-sky-night ${fromAbove}`} opacity={1 - daylight} />
      <SkyLayer className={`text-sky-day ${fromAbove}`} opacity={daylight} />
      <SkyLayer
        className={`text-sky-overcast ${fromAbove}`}
        opacity={overcast * (0.2 + 0.7 * daylight)}
      />
      <SkyLayer
        className={`text-sky-dusk ${alongHorizon}`}
        opacity={dusk * 0.6 * (1 - 0.7 * overcast)}
      />
      <div
        className="absolute -z-10"
        style={{
          left: `${x * 100}%`,
          top: `calc(${height} * ${pathTop} + ${1 - height} * ${horizon})`,
          opacity: visibility * Math.max(0, 1 - 1.15 * overcast),
        }}
      >
        {body === "sun" ? <Sun dusk={dusk} /> : <Moon phase={moonPhase} />}
      </div>
      {weather.clouds > 0 && <Clouds opacity={weather.clouds * (0.25 + 0.4 * daylight)} />}
      {weather.lightning && (
        <SkyLayer
          className={`animate-lightning text-ink/60 motion-reduce:hidden ${fromAbove}`}
          opacity={0}
        />
      )}
    </div>
  );
}

function Clouds({ opacity }: { opacity: number }) {
  return (
    <div
      className={`${skyArea} overflow-hidden mask-[radial-gradient(50%_100%_at_50%_0%,black_40%,transparent)]`}
      style={{ opacity }}
    >
      <MovingTiles
        image={clouds.src}
        tile={[1500, 560]}
        direction="left"
        seconds={180}
        opacity={1}
      />
      <MovingTiles
        image={clouds.src}
        tile={[2300, 830]}
        direction="left"
        seconds={420}
        opacity={0.6}
      />
    </div>
  );
}

function SkyLayer({ className, opacity }: { className: string; opacity: number }) {
  return <div className={`${skyArea} ${className}`} style={{ opacity }} />;
}

/**
 * How the glow of the sun fades, sampled from the Tesla app. It takes this many
 * stops to follow the falloff of real light, so that no edge or ring shows.
 */
const sunFalloff = `radial-gradient(closest-side, ${[
  "rgb(0 0 0 / 97%)",
  "rgb(0 0 0 / 94%) 5%",
  "rgb(0 0 0 / 85%) 11%",
  "rgb(0 0 0 / 70%) 18%",
  "rgb(0 0 0 / 57%) 25%",
  "rgb(0 0 0 / 40%) 36%",
  "rgb(0 0 0 / 25%) 47%",
  "rgb(0 0 0 / 15%) 59%",
  "rgb(0 0 0 / 7%) 74%",
  "rgb(0 0 0 / 2%) 89%",
  "transparent",
].join()})`;

/** A cool white core in a pale glow, which turns warm near the horizon. */
function Sun({ dusk }: { dusk: number }) {
  return (
    <div
      className="absolute h-36 w-32 -translate-1/2 bg-[radial-gradient(closest-side,var(--color-sun-core),transparent_18%)] md:h-72 md:w-64"
      style={{
        backgroundColor: `color-mix(in oklab, var(--color-sun-dusk) ${dusk * 100}%, var(--color-sun-glow))`,
        maskImage: sunFalloff,
      }}
    />
  );
}

const moonRadius = 13;

function Moon({ phase }: { phase: number }) {
  return (
    <div className="absolute grid size-40 -translate-1/2 place-items-center bg-[radial-gradient(closest-side,#dfe7f52e,transparent)]">
      <svg viewBox="-14 -14 28 28" className="size-7">
        <circle r={moonRadius} className="fill-ink/10" />
        <path d={litMoon(phase)} className="fill-ink" />
      </svg>
    </div>
  );
}

/** The lit part as seen from the northern hemisphere: the right side grows first. */
function litMoon(phase: number): string {
  const waxing = phase < 0.5;
  const crescent = phase < 0.25 || phase > 0.75;
  const shadowWidth = Math.abs(Math.cos(2 * Math.PI * phase)) * moonRadius;
  const edge = waxing ? 1 : 0;
  const shadowEdge = waxing === crescent ? 0 : 1;

  return [
    `M0 ${-moonRadius}`,
    `A${moonRadius} ${moonRadius} 0 0 ${edge} 0 ${moonRadius}`,
    `A${shadowWidth} ${moonRadius} 0 0 ${shadowEdge} 0 ${-moonRadius}`,
  ].join("");
}
