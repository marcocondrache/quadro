"use client";

import { usePathname } from "next/navigation";
import { HouseStatusLine } from "@/features/energy/house-status";
import { NotificationsBell } from "@/features/notifications/notifications-bell";
import { WeatherLine } from "@/features/weather/weather-line";

/** On phones only the overview has it: the other pages start with their own title and the way back. */
export function AppHeader() {
  const onOverview = usePathname() === "/";
  // The overview has no title of its own.
  const Title = onOverview ? "h1" : "span";

  return (
    <header className={`px-7 pt-6 pb-4 md:block md:px-10 ${onOverview ? "block" : "hidden"}`}>
      <div className="flex items-center justify-between">
        <Title className="text-title">Casa</Title>
        <NotificationsBell />
      </div>
      <p className="min-h-[1lh] text-detail">
        <HouseStatusLine />
      </p>
      <WeatherLine />
    </header>
  );
}
