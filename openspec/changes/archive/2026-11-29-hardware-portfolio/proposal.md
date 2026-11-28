# Proposal: Hardware Portfolio

## Why

The site has landing pages for 3D-printable models and a blog, but no place to present the PCB projects maintained in GitHub repositories and on OSHWLab, such as `rambros3d/FishyServo` and `rambros3d/Miniata`. Their documentation may live in either place. A portfolio page with one page per project makes that work discoverable on `rambros3d.com`, while a single data file keeps adding projects to a one-entry edit.

## What Changes

- Add `/hardware/`, a listing of all PCB projects showing thumbnail, project name and tagline.
- Add generated detail pages at `/hardware/{project_id}`. Each page renders project documentation with GFM tables, Mermaid diagrams and LaTeX math. GitHub README content is the preferred source; OSHWLab page content is used only when GitHub content is unavailable.
- Add a single project registry. Each entry needs `name` plus a GitHub `link`, an `oshwlab` URL, or both. `project_id` defaults to the GitHub repository name and must be given explicitly when there is no GitHub link. Derived values can be overridden in the entry.
- Establish a single precedence rule: explicit entry value first, then GitHub-derived value, then OSHWLab-derived value. For taglines only, the GitHub README H1 is the last fallback, after the OSHWLab summary.
- Rewrite relative links to the source that supplied the content: GitHub blob URLs for README content, OSHWLab project URLs for OSHWLab content.
- Add a **PCBs** link to the desktop and mobile navbar.
- Add a "Popular Hardware" section to the homepage, styled like the existing Featured Models grid, with cards linking to the project detail pages.
- Add client-side search and sort controls to `/hardware/`: search across `project_name`, `summary` and `project_id`; default sort by creation date newest-first with a last-updated option. All projects remain in static HTML, with no pagination and no new dependencies.
- Render project card thumbnails at a 3:2 aspect ratio in both `/hardware/` and the homepage Popular Hardware grid.
- Group runs of three or more consecutive images in a project description into a responsive gallery with a lightbox; leave pairs and single images inline.
- Use `project_name`, `project_id`, `summary` and `description` as the single vocabulary in data, code, routes and UI labels.
- Introduce a deliberate exception to the site's static-first convention: Mermaid diagrams are rendered by a bundled client script. LaTeX is still rendered to static HTML at build time.
- Optionally accept an `oshwlab` URL and scrape the public page at build time for creation time, publish/update time, license, summary, thumbnail and document content. Both markdown and HTML content are supported. Reproduction cost is not displayed.
- Commit an OSHWLab snapshot per registered project and add `npm run refresh:hardware` to update it. The snapshot is the last-resort fallback when the live OSHWLab page is unreachable or unparseable; GitHub content is not snapshotted.
- Use OSHWLab `created_at` for Created and OSHWLab `oshwhub_publish_at` for Updated, unless the GitHub repository `pushed_at` is newer, in which case Updated uses that value. GitHub `created_at` is not used.
- Seed the registry with `FishyServo` and `Miniata`.

## Capabilities

### New Capabilities

- `hardware-portfolio`: registry-driven PCB project listing, per-project documentation pages with GitHub-first source selection, and site navigation that surfaces hardware work.

### Modified Capabilities

- None. The existing `project30k-showcase` requirements and homepage Featured Models grid remain unchanged; "Popular Hardware" is an additional section.

## Impact

- New files: project registry, OSHWLab snapshot JSON per registered project, `/hardware/` index page, dynamic `[projectId].astro` route, content rendering helper, Mermaid client script, and hardware delta spec.
- Modified files: `src/components/Navbar.astro` (PCBs link, desktop and mobile), `src/pages/index.astro` (Popular Hardware section), `AGENTS.md` (document the static-first exception).
- New dependencies: build-time `remark-gfm`, `remark-math`, `rehype-katex`, `rehype-stringify` and related unified packages; bundled `mermaid` for client-side diagrams; KaTeX CSS.
- Build pipeline: `astro build` reads GitHub READMEs and repository descriptions first, then falls back to live OSHWLab page content, then to the committed OSHWLab snapshot when the live page fails. A build fails only when no usable content source remains. Snapshot use and OSHWLab metadata failures are non-fatal warnings. An authenticated token is mapped into the build step and used for GitHub metadata lookups: an optional user PAT stored as `HARDWARE_GITHUB_TOKEN` is preferred, with the automatic `GITHUB_TOKEN` as fallback. The call is skipped when neither `description` nor `pushed_at` affects output. The automatic token allows 1,000 REST requests/hour per repository; a user PAT allows 5,000/hour; unauthenticated calls allow 60/hour.
- Sitemap: generated project routes are included automatically by the existing `@astrojs/sitemap` integration.
