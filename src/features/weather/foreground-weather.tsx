import clouds from "@/assets/clouds.webp";
import rainTile from "@/assets/rain.svg";
import snowTile from "@/assets/snow.svg";
import { MovingTiles } from "./moving-tiles";
import type { Weather } from "./weather-conditions";

/** The weather between the viewer and the house. */
export function ForegroundWeather({ weather }: { weather: Weather }) {
  const { rain, snow, fog } = weather;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden mask-[radial-gradient(closest-side,black_60%,transparent)]"
    >
      {fog > 0 && <Fog amount={fog} />}
      {rain > 0 && <Rain amount={rain} />}
      {snow > 0 && <Snow amount={snow} />}
    </div>
  );
}

function Fog({ amount }: { amount: number }) {
  return (
    <div className="absolute inset-0" style={{ opacity: amount }}>
      <div className="absolute inset-0 bg-linear-to-b from-transparent via-sky-overcast/45 via-60% to-sky-overcast/20" />
      <MovingTiles
        image={clouds.src}
        tile={[1300, 900]}
        direction="left"
        seconds={110}
        opacity={0.22}
      />
    </div>
  );
}

/** Two layers, like the snow: the far one is smaller and slower. */
function Rain({ amount }: { amount: number }) {
  return (
    <div className="absolute -inset-[10%] rotate-8">
      <MovingTiles
        image={rainTile.src}
        tile={[170, 170]}
        direction="down"
        seconds={0.55}
        opacity={0.4 + amount * 0.2}
      />
      <MovingTiles
        image={rainTile.src}
        tile={[290, 290]}
        direction="down"
        seconds={0.6}
        opacity={0.2 + amount * 0.7}
      />
    </div>
  );
}

function Snow({ amount }: { amount: number }) {
  return (
    <div className="absolute -inset-[10%] rotate-6">
      <MovingTiles
        image={snowTile.src}
        tile={[180, 180]}
        direction="down"
        seconds={9}
        opacity={0.3 + amount * 0.3}
      />
      <MovingTiles
        image={snowTile.src}
        tile={[300, 300]}
        direction="down"
        seconds={8}
        opacity={amount * 0.85}
      />
    </div>
  );
}
