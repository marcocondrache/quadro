import type { Metadata } from "next";
import type { ReactNode } from "react";
import { HassSession } from "@/features/account/hass-session";
import { AppHeader } from "@/layout/app-header";
import { SideNav } from "@/layout/app-nav";
import "@/styles/index.css";

export const metadata: Metadata = { title: "Quadro" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <div className="isolate min-h-dvh overflow-x-clip bg-canvas font-sans text-ink antialiased">
          <HassSession>
            {/* At most the side column, its gap and 56rem of content with its padding, centered. */}
            <div className="mx-auto max-w-[84.5rem]">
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
          </HassSession>
        </div>
      </body>
    </html>
  );
}
