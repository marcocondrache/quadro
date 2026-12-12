import { createRootRoute, Link, Outlet } from "@tanstack/react-router";
import { useHassActions, useNarrow } from "@/hass/hooks";

export const Route = createRootRoute({ component: RootLayout });

function RootLayout() {
  const narrow = useNarrow();
  const { toggleMenu } = useHassActions();

  return (
    <div className="min-h-dvh bg-neutral-950 text-neutral-100">
      <header className="flex items-center gap-4 px-4 py-3">
        {narrow && (
          <button
            type="button"
            aria-label="Apri il menu"
            onClick={toggleMenu}
            className="-ml-2 rounded-lg p-2 text-neutral-300 hover:bg-neutral-800"
          >
            <svg
              viewBox="0 0 24 24"
              className="size-5"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            >
              <path d="M4 7h16M4 12h16M4 17h16" />
            </svg>
          </button>
        )}
        <span className="text-lg font-semibold">Nido</span>
        <nav className="flex gap-4 text-sm text-neutral-400">
          <Link to="/" activeProps={{ className: "text-neutral-100" }}>
            Panoramica
          </Link>
        </nav>
      </header>
      <main className="px-4 pb-8">
        <Outlet />
      </main>
    </div>
  );
}
