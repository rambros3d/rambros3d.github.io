# Proposal: Models Portfolio

## Why

The site presents PCB projects at `/hardware/` but has no equivalent page for the 3D printable models published on Printables, MakerWorld and Thingiverse. Model descriptions currently live only on those platforms. A `/models/` portfolio with one detail page per model makes that work discoverable on `rambros3d.com` while keeping additions in a single registry.

## What Changes

- Add `/models/`, a listing of all 3D printable models with thumbnail, model name and summary, using the same card grid, search and sort behavior as `/hardware/`.
- Add generated detail pages at `/models/{model_id}` with a Summary, metadata row (Created, Updated, License, Source) and a Description section rendered from the source platform's HTML.
- Add a registry where each model needs `model_id`, `model_name` and at least one source URL. Printables, MakerWorld and Thingiverse URLs are supported; explicit values override derived ones.
- Use Printables as the primary source: its anonymous GraphQL endpoint provides name, summary, HTML description, license, dates, counts and thumbnails. MakerWorld and Thingiverse URLs are supported as Source links; their pages are Cloudflare-gated or token-gated, so they are not reliable build-time content sources.
- Add committed snapshots of raw source data with `npm run refresh:models`; a build uses a snapshot only when the live source fails, and warns with its `fetchedAt`.
- Add a Models link to the desktop and mobile navbar and a "Popular Models" section to the homepage.
- Reuse the hardware portfolio's sanitized HTML rendering, responsive gallery with lightbox, ordinal dates, 3:2 cards and OpenSpec structure.

## Capabilities

### New Capabilities

- `models-portfolio`: registry-driven 3D printable model listing, detail pages with platform-sourced descriptions, source metadata and snapshots.

### Modified Capabilities

- None. The `hardware-portfolio` behavior is unchanged; shared helpers are parameterized where needed.

## Impact

- New files: model registry, resolver, snapshot module and refresh script, `/models/` index, `[model_id]` route, model spec and change artifacts, 57 snapshot files.
- Modified files: `src/components/Navbar.astro`, `src/pages/index.astro`, shared rendering helpers, `AGENTS.md`.
- Build pipeline: `astro build` calls the Printables GraphQL API for each registered model, falling back to committed snapshots. Failures without any content source are reported per model.
- Sitemap: the existing `@astrojs/sitemap` integration picks up the generated routes.
