# AGENTS.md

nido is a React home control panel that runs inside Home Assistant as a `panel_custom` (`src/panel.tsx`) and standalone in development (`src/main.tsx`). Both feed the same `HassStore` (`src/hass/`); components read it through the hooks in `src/hass/hooks.ts`.

## Conventions

- Optimize for the reader. Prefer clear names, short functions, and obvious control flow over compact code.
- Performance matters. Home Assistant pushes state changes many times a second: subscribe to the smallest slice of the store a component needs, and justify any extra render or websocket round trip.
- Do not add a dependency unless the task needs it.
- Comment only to explain a non-obvious why.
- Navigate through the router, never `history` directly: inside the panel, Home Assistant owns the URL.

## ui-sdk

Before using ui-sdk, follow the `ui-sdk` skill if it's installed, and read `node_modules/@ui-sdk/react/docs/llms.txt`. To build a new component, also search `node_modules/@ui-sdk/react/docs/core.md` by heading, and read `rendering.md` next to it.

## Checks

- `mise run check`
- `mise run build`

## Git

Commits use conventional commits (`type(scope): subject`).
