import layout from "@/assets/energy-house.json";
import dayHouse from "@/assets/energy-house-day.webp";

/** The house of the energy view by itself: no sky, cables or readings. */
export function HouseStill() {
  return (
    // The render has empty space above the roof, which is cropped away.
    <div className="-mx-7 overflow-hidden md:mx-0 md:max-w-2xl">
      <img
        src={dayHouse.src}
        alt=""
        width={layout.width}
        height={layout.height}
        className="-mt-[12%] w-full"
      />
    </div>
  );
}
