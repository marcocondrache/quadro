# AGENTS.md

nido is a React home control panel that runs inside Home Assistant as a `panel_custom` (`src/panel/`) and standalone in development (`src/main.tsx`). Both feed the same `HassStore` (`src/lib/hass/`); components read it through the hooks in `src/lib/hass/hooks.ts`.

## Layout

- `src/routes/`: file-based routes. Keep them thin; `src/routeTree.gen.ts` is generated from them.
- `src/layout/`: the header, the navigation and the page titles around every page.
- `src/features/`: one folder per subject, with its components and the hooks that read its data: `controls`, `energy`, `heating`, `weather`, and `house`, the scene the others draw on.
- `src/components/`: controls shared by the features and the layout, built on ui-sdk.
- `src/lib/`: formatting and `observable.ts`, the base of every store kept outside React.
- `src/lib/hass/`: the store, its React hooks, and the direct connection used in development.
- `src/assets/`: images bundled with the panel. The `energy-house`, `heating-house` and `controls-house` images and JSON are rendered by `artwork/energy_house.py`, `artwork/heating_house.py` and `artwork/controls_house.py`; change the model, not the files. The clouds, rain and snow come from `artwork/weather.py`.
- `artwork/`: Blender models. `energy_house.py` is the generic house of the energy view, `heating_house.py` is the same house without its roof for the heating view, `controls_house.py` is the house behind its gates for the controls view, `kit.py` has the helpers to build a house and render it.
- `src/styles/`: global CSS and the Tailwind entry.
- `src/panel/`: the custom element and everything that talks to the Home Assistant frontend. `boot.ts` is the build entry.

Import with `@/` across folders and `./` within one. File names are kebab-case.

## Conventions

- Optimize for the reader. Prefer clear names, short functions, and obvious control flow over compact code.
- Performance matters. Home Assistant pushes state changes many times a second: subscribe to the smallest slice of the store a component needs, and justify any extra render or websocket round trip.
- Do not add a dependency unless the task needs it.
- Comment only to explain a non-obvious why.
- Navigate through the router, never `history` directly: inside the panel, Home Assistant owns the URL.

## ui-sdk

Use a ui-sdk component or helper before writing your own: `Button` instead of `<button>`, also for links that look like controls, and `@ui-sdk/core/number` to format and clamp numbers. Check what a component adds to the bundle: `NavigationMenu` costs 29 kB gzipped for its panels, so the plain links of the navigation don't use it.

Before using ui-sdk, follow the `ui-sdk` skill if it's installed, and read `node_modules/@ui-sdk/react/docs/llms.txt`. To build a new component, also search `node_modules/@ui-sdk/react/docs/core.md` by heading, and read `rendering.md` next to it.

## Checks

- `mise run check`
- `mise run build`

## Git

Commits use conventional commits (`type(scope): subject`).
