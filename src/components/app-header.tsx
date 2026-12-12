import { useHassActions, useNarrow } from "@/lib/hass/hooks";

export function AppHeader() {
  const narrow = useNarrow();
  const { toggleMenu } = useHassActions();

  return (
    <header className="flex items-center justify-between px-7 pt-6 pb-4 md:px-10">
      <span className="text-title">Nido</span>
      {narrow && (
        <button
          type="button"
          aria-label="Apri il menu"
          onClick={toggleMenu}
          className="-mr-2.5 rounded-lg p-2.5 hover:bg-raised"
        >
          <svg
            viewBox="0 0 24 24"
            className="size-6"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            aria-hidden="true"
          >
            <path d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>
      )}
    </header>
  );
}
