# AGENTS.md

quadro is a React home control panel, a Next.js app that talks to Home Assistant over its websocket API. It is built as a static export: every page is a client component that renders once `HassSession` (`src/features/account/hass-session.tsx`) has signed in with Home Assistant's login, connected and filled the `HassStore`; components read it through the hooks in `src/lib/hass/hooks.ts`.

## Layout

- `src/app/`: the App Router. `layout.tsx` holds the frame around every page; each `page.tsx` starts with `"use client"` and stays thin. `manifest.ts` and the `icon.png`, `icon-maskable.png` and `apple-touch-icon.png` routes, which `app-icon.tsx` draws from the logo in `public/icon.svg`, make the app installable.
- `src/layout/`: the header, the navigation and the page titles around every page, and `service-worker.tsx`, which registers `public/sw.js`. Every `page.tsx` wraps its content in `PageTransition`; a link to a page under the current one passes `transitionTypes={pushTransition}`, and the way back `popTransition`, so the page slides the right way on phones. `scroll-memory.tsx` opens the page above where it was left.
- `public/`: files served as they are. `icon.svg` is the logo; `sw.js` keeps the pages and their scripts on the device, a cache per release; `_headers` is the caching on Cloudflare, as `deploy/nginx.conf` is in the container.
- `src/features/`: one folder per subject, with its components and the hooks that read its data: `account`, the sign-in, the session around every page and the settings, `controls`, `media`, `heating`, `cleaning`, the robot, `energy`, `weather`, `schedules`, the automations, `notifications`, the bell and "Notifications", and `house`, the scene the others draw on. A subject's entities are in its `*-settings.ts`; add them to `account/used-entities.ts` too.
- `src/components/`: controls shared by the features and the layout, built on ui-sdk: `Row` for menu rows, `Card` with its split `CardActions`, `Tile` for the overview on wide screens, `ToggleSwitch`, `Segmented`, `ChoiceTiles` and `LevelSlider` to choose one of a few options, `IconButton`, `ConfirmDialog` and `Leaving`, for what fades and closes its gap before it goes.
- `src/lib/`: formatting, `i18n.ts` for the language of the browser, `clock.ts` for the time by the minute, `use-requested.ts` to show what was asked until an entity reports it, `haptics.ts` for the tap a native switch gives, and `use-wide-screen.ts` for content whose hooks must not run on phones.
- `src/lib/hass/`: the store, its React hooks, the tokens of the sign-in, the connection to Home Assistant and `queries.ts`, the TanStack Query client. Read what it answers to a request with `useQuery`, adding `polled(interval)` for what must stay fresh, or `subscribed(…)` for what it pushes. Use `useMutation` for a service call whose outcome the page shows. Only the entities stay in the store, as they change too often for a query.
- `src/assets/`: images bundled with the app. The `energy-house`, `heating-house` and `controls-house` images and JSON are rendered by `artwork/energy_house.py`, `artwork/heating_house.py` and `artwork/controls_house.py`; change the model, not the files. The clouds, rain and snow come from `artwork/weather.py`.
- `artwork/`: Blender models. `energy_house.py` is the generic house of the energy view, `heating_house.py` is the same house without its roof for the heating view, `controls_house.py` is the house behind its gates for the controls view, `kit.py` has the helpers to build a house and render it.
- `src/styles/`: global CSS and the Tailwind entry.

Import with `@/` across folders and `./` within one. File names are kebab-case.

## Conventions

- Optimize for the reader. Prefer clear names, short functions, and obvious control flow over compact code.
- Performance matters. Home Assistant pushes state changes many times a second: subscribe to the smallest slice of the store a component needs, and justify any extra render or websocket round trip.
- State that several components share goes in a Zustand store, next to the feature that owns it, as in `cleaning/rooms.ts`. What one component uses stays in `useState`.
- Do not add a dependency unless the task needs it.
- Comment only to explain a non-obvious why.
- Write the code, comments and docs in English. Give every text of the interface in English and Italian with `t({ en, it })` from `@/lib/i18n`, the labels in the settings too, and format numbers, dates and sorting with its `formatLocale`, never a fixed locale.
- Navigate with `next/link` and `next/navigation`, never `history` directly.

## Next.js

Read the guide for the installed version in `node_modules/next/dist/docs/` before writing Next.js code: it may differ from what you know. A static export has no server, so no server actions, middleware or image optimization, and route handlers only as static `GET`s, rendered by the build.

## ui-sdk

Use a ui-sdk component or helper before writing your own: `Button` instead of `<button>`, also for links that look like controls, and `@ui-sdk/core/number` to format and clamp numbers. Check what a component adds to the bundle: `NavigationMenu` costs 29 kB gzipped for its panels, so the plain links of the navigation don't use it.

Before using ui-sdk, follow the `ui-sdk` skill if it's installed, and read `node_modules/@ui-sdk/react/docs/llms.txt`. To build a new component, also search `node_modules/@ui-sdk/react/docs/core.md` by heading, and read `rendering.md` next to it.

## Checks

- `mise run check`
- `mise run build`

## Git

Commits use conventional commits (`type(scope): subject`).
