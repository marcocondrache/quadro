import type { Metadata } from "next";
import type { ReactNode } from "react";
import { HassSession } from "@/features/account/hass-session";
import { AppHeader } from "@/layout/app-header";
import { SideNav } from "@/layout/app-nav";
import "@/styles/index.css";

export const metadata: Metadata = { title: "Quadro" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="it">
      <body>
        <div className="isolate min-h-dvh overflow-x-clip bg-canvas font-sans text-ink antialiased">
          <HassSession>
            <AppHeader />
            <div className="md:grid md:grid-cols-[minmax(16rem,24rem)_1fr] md:gap-8">
              <div className="hidden px-5 pt-4 md:block">
                <SideNav />
              </div>
              <main className="px-7 py-6 md:py-4 md:pr-10 md:pl-0">{children}</main>
            </div>
          </HassSession>
        </div>
      </body>
    </html>
  );
}
