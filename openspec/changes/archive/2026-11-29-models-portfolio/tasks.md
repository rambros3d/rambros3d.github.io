# Tasks: Models Portfolio

## 1. Registry and resolver

- [x] 1.1 Create `src/data/models.ts` with a typed registry where `model_id`, `model_name` and at least one source URL are required and `summary`, `thumbnail` and `description` are optional; verify the type compiles.
- [x] 1.2 Seed the registry with all 57 models from Printables user `303687` using `userModels(userId: 303687, limit: 100)`, canonical URLs `https://www.printables.com/model/{id}-{slug}`, model_name from `name` and model_id from `slug`; verify 57 entries and no duplicate ids.
- [x] 1.3 Implement `src/lib/models.ts` with a build-time resolver that fetches `print(id:)` from `https://api.printables.com/graphql/`, exposes a stub-testable fetch interface, and derives summary, thumbnail, description, license, dates and source links with Printables-first precedence; verify stubbed responses and failure warnings.
- [x] 1.4 Add snapshot loading and `npm run refresh:models` writing `src/data/model-snapshots/{model_id}.json`; verify all 57 snapshots contain raw source data, URL and `fetchedAt`, and that a forced live failure falls back with a warning.

## 2. Rendering and routes

- [x] 2.1 Parameterize shared rendering helpers where they hardcode hardware names, including the gallery CSS class, without changing hardware output; verify hardware build output is unchanged.
- [x] 2.2 Create `src/pages/models/index.astro` using `ProjectCard.astro` with search, sort defaulting to Updated descending, no-match message and 3:2 cards; verify all 57 cards render with static HTML and working controls.
- [x] 2.3 Create `src/pages/models/[model_id].astro` with `getStaticPaths()`, Summary, metadata row, Description section, sanitized HTML, responsive gallery and lightbox, and Source links for all registered platforms; verify known and unknown routes.
- [x] 2.4 Reuse ordinal date-only formatting with Created from first publication date and Updated from modification date; verify date format and no time component.

## 3. Navigation and homepage

- [x] 3.1 Add a Models link to desktop and mobile variants of `src/components/Navbar.astro`; verify both viewport layouts.
- [x] 3.2 Add a "Popular Models" section to `src/pages/index.astro` using `ProjectCard.astro`; verify cards link to `/models/{model_id}`.
- [x] 3.3 Document the model source policy, snapshot rule and link-only Thingiverse behavior in `AGENTS.md`; verify the text matches the design.

## 4. Verification

- [x] 4.1 Run `npm run check` and `npm run build`; verify 57 model routes plus `/models/` exist in `dist/` and the sitemap.
- [x] 4.2 Inspect built pages for sanitized descriptions, gallery/lightbox, metadata Source links, summary labels and ordinal dates; verify no raw script tags from descriptions.
- [x] 4.3 Run `openspec validate models-portfolio --strict`.
