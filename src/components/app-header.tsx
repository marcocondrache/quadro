import { Link } from "@tanstack/react-router";
import { useHassActions, useNarrow } from "@/lib/hass/hooks";

export function AppHeader() {
  const narrow = useNarrow();
  const { toggleMenu } = useHassActions();

  return (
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
      <nav className="flex gap-4 text-sm">
        <Link
          to="/"
          className="no-underline"
          activeProps={{ className: "text-neutral-100" }}
          inactiveProps={{ className: "text-neutral-400" }}
        >
          Panoramica
        </Link>
      </nav>
    </header>
  );
}
