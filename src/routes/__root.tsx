import { createRootRoute, Outlet } from "@tanstack/react-router";
import { AppHeader } from "@/components/app-header";
import { SideNav } from "@/components/app-nav";

export const Route = createRootRoute({ component: RootLayout });

function RootLayout() {
  return (
    <div className="isolate min-h-dvh overflow-x-clip bg-canvas font-sans text-ink antialiased">
      <AppHeader />
      <div className="md:grid md:grid-cols-[minmax(16rem,24rem)_1fr] md:gap-8">
        <div className="hidden px-5 md:block">
          <SideNav />
        </div>
        <main className="px-7 py-6 md:py-4 md:pr-10 md:pl-0">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
