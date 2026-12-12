import { Link } from "@tanstack/react-router";

export function AppNav() {
  return (
    <nav>
      <Link
        to="/"
        className="group flex items-center gap-4 rounded-xl px-5 py-4 text-row text-ink no-underline hover:bg-raised/60 aria-[current=page]:bg-raised"
      >
        <HomeIcon />
        Panoramica
      </Link>
    </nav>
  );
}

function HomeIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="size-6 shrink-0 text-ink-muted group-aria-[current=page]:text-ink"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M12 2.5 3.5 9.8V20a1 1 0 0 0 1 1h5v-6.5h5V21h5a1 1 0 0 0 1-1V9.8L12 2.5Z" />
    </svg>
  );
}
