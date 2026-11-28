# Tasks: Hardware Portfolio

## 1. Dependencies and project data

- [x] 1.1 Declare the README rendering and Mermaid packages in `package.json` and run `npm install`; verify installation succeeds with no unmet peer dependency errors.
- [x] 1.2 Update `src/data/hardware.ts` so `name` is required, a GitHub `link` and/or an `oshwlab` URL is supplied (at least one), and `projectId`, `tagline` and `thumbnail` are optional overrides; require `projectId` when no GitHub link exists; verify both seed entries compile with no derived fields set.

## 2. Content pipeline

- [x] 2.1 Implement source resolution that reads the GitHub README and description first (using `GITHUB_TOKEN` when available) and falls back to OSHWLab content when GitHub content is unavailable; verify a forced GitHub failure uses OSHWLab content, and a failure of both sources reports the project and both attempted sources.
- [x] 2.2 Render markdown from either source through the same GFM, KaTeX and Mermaid pipeline; when OSHWLab content is HTML, sanitize it before injection; verify both seed projects render tables, math and diagrams and that an OSHWLab HTML fixture contains no executable script.
- [x] 2.3 Sanitize source HTML and rewrite relative links against the supplying source: GitHub blob and raw URLs for README content, OSHWLab project URL for OSHWLab content; verify a relative `firmware/README.md` link becomes a GitHub blob URL and an untrusted script tag is removed.
- [x] 2.4 Resolve thumbnails in the order explicit override, first GitHub README image, OSHWLab `thumb`; verify Miniata uses its GitHub README image and an explicit override still wins.

## 3. Routes and components

- [x] 3.1 Create `ProjectCard.astro` that renders thumbnail, name and tagline as a link; verify it accepts a target href and renders all three elements.
- [x] 3.2 Create `src/pages/hardware/index.astro` listing every project via `ProjectCard.astro`; verify `/hardware/` shows both seed projects with correct names and taglines in `npm run dev`.
- [x] 3.3 Keep `src/pages/hardware/[projectId].astro` driven by `getStaticPaths()` and the resolved content source; verify `/hardware/FishyServo` and `/hardware/Miniata` render their documentation and that an unknown id returns 404.
- [x] 3.4 Add a page-scoped script importing `mermaid` and rendering the diagram containers; verify both project pages show rendered flowcharts in the browser with no unresolved diagram source text.

## 4. Navigation, homepage and documentation

- [x] 4.1 Add a PCBs link to `/hardware/` in both navbar variants in `src/components/Navbar.astro`; verify it appears at desktop and mobile widths and leaves the existing Docs link behavior unchanged.
- [x] 4.2 Add a "Popular Hardware" section to `src/pages/index.astro` using `ProjectCard.astro`, with cards linking to detail pages; verify the section appears on `/` with both projects and correct links.
- [x] 4.3 Document the Mermaid client-script exception and the GitHub-first source policy in `AGENTS.md`; verify both are stated and that no reproduction cost display is documented.

## 5. OSHWLab metadata

- [x] 5.1 Add an optional `oshwlab` field to the project type and seed Miniata with `https://oshwlab.com/shreeramlive/project_argqnhvk`; verify the entry compiles with the new field and no entry without it is required to supply one.
- [x] 5.2 Update the build-time scraper to read the project object from the Next.js RSC payload and extract `introduction`, `created_at`, `oshwhub_publish_at`, `license`, `thumb`, `content` and `text_editor_type`; verify Miniata yields all of these and that reproduction cost is ignored.
- [x] 5.3 Apply GitHub-first precedence: explicit value, then GitHub-derived value, then OSHWLab value, with the GitHub README H1 moved to last priority for taglines only; verify Miniata keeps its GitHub description, uses the GitHub README image for its thumbnail, an explicit override wins, a descriptionless project with an OSHWLab summary uses that summary, and FishyServo falls back to its README H1.
- [x] 5.4 Render a metadata row with Created, Updated and License only when OSHWLab data exists; verify the Miniata page shows three values, FishyServo shows no row, and no reproduction cost appears on any page.
- [x] 5.5 Treat OSHWLab fetch and parse failures as non-fatal warnings; verify a forced failure still builds both projects with GitHub derived values.

## 6. OSHWLab snapshot fallback

- [x] 6.1 Create `src/data/snapshots/Miniata.json` with `fetchedAt`, the OSHWLab URL, `introduction`, `created_at`, `oshwhub_publish_at`, `license`, `thumb`, `content` and `text_editor_type`; verify the file parses and contains raw source content rather than rendered HTML.
- [x] 6.2 Add `npm run refresh:hardware` to fetch configured OSHWLab URLs and rewrite snapshot files; verify a run with a stub fetch produces the same schema without requiring a live network.
- [x] 6.3 Wire the resolver to load a snapshot after live OSHWLab fetch or parse failure; verify a forced live failure uses snapshot tagline, thumbnail, metadata and body content, and logs a warning containing `fetchedAt`.
- [x] 6.4 Verify GitHub remains preferred: with GitHub content available the snapshot is not used for the body; with no GitHub link and no live OSHWLab, a snapshot-only project still builds.
- [x] 6.5 Document the snapshot and refresh command in `AGENTS.md`; verify the snapshot fallback and `npm run refresh:hardware` are stated.

## 7. Project dates

- [x] 7.1 Extend the GitHub repository metadata helper to return `pushed_at` alongside `description` from the same API call; verify a stubbed response yields both values and a failed call yields neither.
- [x] 7.2 Resolve Created as OSHWLab `created_at` only, and Updated as the later of OSHWLab `oshwhub_publish_at` from live data or snapshot and GitHub `pushed_at`; verify Miniata keeps its OSHWLab time, a fixture with a newer GitHub push shows the GitHub time, and an API failure keeps the OSHWLab time.
- [x] 7.3 Verify projects without OSHWLab data show no Created or Updated row, and that both displayed dates use the same UTC format.

## 8. GitHub API rate limit

- [x] 8.1 Add `env: GITHUB_TOKEN: ${{ secrets.GITHUB_TOKEN }}` to the `withastro/action@v6` build step in `.github/workflows/deploy.yml`; verify the workflow parses and the build can read the token when present.
- [x] 8.2 Skip the GitHub repo metadata call when an entry has an explicit tagline and no OSHWLab source or snapshot; verify a stubbed fetch records zero `api.github.com` calls for that case and one call for each seed project.
- [x] 8.3 Document the metadata fetch policy in `AGENTS.md`: token provided by the workflow, call skipped when unused, graceful fallback otherwise, 1,000/hour for the automatic token, 5,000/hour for a user PAT, 60/hour unauthenticated; verify the text matches the design.
- [x] 8.4 Change the build-step env to `GITHUB_TOKEN: ${{ secrets.HARDWARE_GITHUB_TOKEN || secrets.GITHUB_TOKEN }}` so an optional user PAT secret is preferred and the automatic token remains the fallback; verify the workflow YAML parses and the referenced secret name is `HARDWARE_GITHUB_TOKEN`. The secret value is configured in GitHub by the user and is never stored in the repository.

## 9. Integration verification

- [x] 9.1 Run `npm run build`; verify `dist/hardware/index.html`, `dist/hardware/FishyServo/index.html` and `dist/hardware/Miniata/index.html` exist and the sitemap includes all three routes.
- [x] 9.2 Inspect both built project pages; verify math is present in static HTML, diagrams are initialized by the bundled script, images load, relative links point to GitHub, and no reproduction cost text appears.

## 10. Hardware listing controls

- [x] 10.1 Add a search input and sort select to `src/pages/hardware/index.astro` with a page-scoped inline script; verify all cards remain in static HTML and are visible without JavaScript.
- [x] 10.2 Implement case-insensitive search across project_name, summary and project_id; verify a query filters cards, a no-match message appears, and clearing the query restores all cards.
- [x] 10.3 Implement sort by created date descending as default and updated date descending as the alternative, with date-less projects last and project_name A-Z ties; verify with stubbed projects including one without dates.
- [x] 10.4 Verify search and sort work together and that both controls are keyboard accessible.

## 11. Card thumbnails

- [x] 11.1 Replace the fixed `h-40` thumbnail container in `ProjectCard.astro` with `aspect-[3/2]` and `object-cover`; verify `/hardware/` and homepage cards render 3:2 at mobile and desktop widths, including the no-image fallback.
- [x] 11.2 Run `npm run build` and verify card links, project names and summaries are unchanged in both grids.

## 12. Description gallery

- [x] 12.1 Add a local rehype transform that groups runs of three or more consecutive image-only paragraphs into a `hardware-gallery` container; verify a stubbed description with three images produces one group and a two-image run stays inline.
- [x] 12.2 Style the gallery as two columns on small screens and three from md up, and add a native `<dialog>` lightbox with a small page-scoped script; verify click-to-open, Escape/close control and keyboard access in headless Chromium.
- [x] 12.3 Verify rewritten image URLs, alt text and lazy loading survive the transform, and that single images and card thumbnails are unaffected.

## 13. Nomenclature rename

- [x] 13.1 Rename data keys and TypeScript fields to `project_name`, `project_id`, `summary` and `description` across `src/data/hardware.ts`, `src/lib/hardware.ts` and `src/lib/hardware-snapshots.ts`.
- [x] 13.2 Rename the dynamic route file to `src/pages/hardware/[project_id].astro`, update `getStaticPaths()` params, and update card props and both grids including the homepage section.
- [x] 13.3 Change visible labels to Summary and Description, with a Description heading above the rendered body; verify no "tagline" identifier or label remains in hardware code or UI.
- [x] 13.4 Run `npm run check`, `npm run build` and `openspec validate hardware-portfolio --strict`; verify project URLs are unchanged and all three routes still exist in `dist/`.
