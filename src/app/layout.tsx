import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { ConnectionStatus } from "@/features/account/connection-status";
import { HassSession } from "@/features/account/hass-session";
import { AppHeader } from "@/layout/app-header";
import { SideNav } from "@/layout/app-nav";
import { ScrollMemory } from "@/layout/scroll-memory";
import { ServiceWorker } from "@/layout/service-worker";
import "@/styles/index.css";

export const metadata: Metadata = {
  title: "Quadro",
  applicationName: "Quadro",
  icons: {
    icon: [
      { url: "/icon.svg", type: "image/svg+xml" },
      { url: "/icon.png", type: "image/png", sizes: "512x512" },
    ],
    apple: "/apple-touch-icon.png",
  },
  // Opened from the home screen, iOS draws the status bar over the page, which leaves it room.
  appleWebApp: { capable: true, title: "Quadro", statusBarStyle: "black-translucent" },
};

export const viewport: Viewport = {
  themeColor: "#161718",
  colorScheme: "dark",
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        {/* Clear of the notch, the status bar and the home indicator. */}
        <div className="isolate min-h-dvh overflow-x-clip bg-canvas pt-[env(safe-area-inset-top)] pr-[env(safe-area-inset-right)] pb-[env(safe-area-inset-bottom)] pl-[env(safe-area-inset-left)] font-sans text-ink antialiased">
          <HassSession>
            {/* At most the side column, its gap and 56rem of content with its padding, centered. Fades in once connected. */}
            <div className="mx-auto max-w-[84.5rem] transition-opacity duration-300 ease-out starting:opacity-0">
              <AppHeader />
              <div className="md:grid md:grid-cols-[clamp(16rem,30vw,24rem)_minmax(0,1fr)] md:gap-8">
                <div className="hidden px-5 pt-4 md:block">
                  <SideNav />
                </div>
                {/* A container, so the grids inside follow the width of the content, not of the screen. */}
                <main className="@container px-7 pt-6 pb-16 md:pt-4 md:pr-10 md:pl-0">
                  {children}
                </main>
              </div>
            </div>
            <ConnectionStatus />
            <ScrollMemory />
          </HassSession>
        </div>
        <ServiceWorker />
      </body>
    </html>
  );
}
