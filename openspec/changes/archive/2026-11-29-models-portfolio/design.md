# Design: Models Portfolio

## Context

The hardware capability at `/hardware/` already provides a registry, build-time external content resolution, sanitized HTML rendering, snapshots, search/sort, cards, galleries and detail-page metadata. The 3D printable models are published on Printables, MakerWorld and Thingiverse. An explore agent found that Printables exposes a usable anonymous GraphQL endpoint, MakerWorld pages are Cloudflare-gated, and Thingiverse's API terms forbid redistributing content. See proposal.md for motivation and the delta spec for behavior.

## Goals / Non-Goals

**Goals:**

- Mirror the hardware portfolio UX for models with minimal new code.
- Fetch all 57 `@rambros` Printables models at build time and derive their fields.
- Keep rendered descriptions static and sanitized; use snapshots for build resilience.

**Non-Goals:**

- Redistributing Thingiverse description content.
- Adding a headless browser or third-party proxy to CI for MakerWorld.
- Adding Mermaid or math rendering to model descriptions.
- Changing hardware portfolio behavior.

## Decisions

### Registry

`src/data/models.ts` exports entries with `model_id`, `model_name` and at least one of `printables`, `makerworld` or `thingiverse`. Optional `summary`, `thumbnail` and `description` overrides are allowed. `model_id` is explicit and derived from the Printables slug when generating entries. All 57 models from Printables user `303687` (`@rambros`) are seeded with canonical URLs `https://www.printables.com/model/{id}-{slug}`.

### Printables source

At build time the resolver POSTs to `https://api.printables.com/graphql/`:

- `userModels(userId: 303687, limit: 100)` for the registry generation (offline helper).
- `print(id: "...")` per model for `name`, `slug`, `summary`, `description`, `firstPublish`, `datePublished`, `modified`, `license { name }`, `image { filePath }`, `images { filePath }`, counts and `user { handle }`.

Image URLs are `https://media.printables.com/${image.filePath}`. Descriptions are HTML and go through the existing sanitizing `renderHtml()` path with URL rewriting against the Printables model URL. All parser fields are optional; failures warn rather than crash unless no content source remains.

### Source precedence

Explicit registry value, then Printables, then MakerWorld, then Thingiverse. MakerWorld and Thingiverse URLs are accepted as Source links. Thingiverse content is never rendered locally; its terms prohibit redistribution. MakerWorld summary HTML is used only if no Printables description and an explicit or snapshot source exists.

### Snapshots

`src/data/model-snapshots/{model_id}.json` stores the raw source payload, source URL and `fetchedAt`, never rendered HTML. `npm run refresh:models` regenerates snapshots from live sources. A build tries live first and uses the snapshot only on failure, logging a warning with `fetchedAt`.

### Shared component reuse

`ProjectCard.astro` is reused directly. The search/sort script is copied with `models-` ids and defaults to Updated descending. The detail page reuses the metadata row, 3:2 card styling, responsive image gallery, lightbox and ordinal date formatter. Shared helpers are parameterized where they hardcode hardware names, such as the gallery CSS class, without changing hardware output.

### Navigation and homepage

`Navbar.astro` gains a Models link in both desktop and mobile menus. `src/pages/index.astro` gains a "Popular Models" section using the same card component.

## Risks / Trade-offs

- [Printables GraphQL is undocumented] → all fields optional, snapshot fallback, warning-based failures.
- [Cloudflare blocks platform HTML] → use the GraphQL API only; no browser or proxy in CI.
- [Thingiverse terms] → link-out only; no local description or thumbnail from Thingiverse.
- [Many routes] → 57 models produce 57 static pages; build time grows modestly.
- [Hotlinked images] → Printables media URLs are used directly, matching the hardware pattern.

## Migration Plan

Create the registry and snapshots, implement routes and navigation, build, deploy via the existing Pages workflow, and verify all 57 routes and sitemap entries. No existing routes change.
