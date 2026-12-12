import { createRootRoute, Outlet } from "@tanstack/react-router";
import { AppHeader } from "@/components/app-header";

export const Route = createRootRoute({ component: RootLayout });

function RootLayout() {
  return (
    <div className="min-h-dvh bg-neutral-950 text-neutral-100">
      <AppHeader />
      <main className="px-4 pb-8">
        <Outlet />
      </main>
    </div>
  );
}
