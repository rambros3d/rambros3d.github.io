# Design: Hardware Portfolio

## Context

This is an Astro 6 static site deployed to GitHub Pages. Landing pages are `.astro` files under `src/pages/` using `LandingLayout.astro`; `AGENTS.md` requires static-first output and no JavaScript dependencies unless needed. Project documentation may be a GitHub README (GFM, `$...$` math, Mermaid diagrams) or an OSHWLab project page whose `content` field can be markdown or HTML. GitHub cannot be embedded in an iframe (`x-frame-options: deny`), so content must be rendered locally. See proposal.md for motivation and the delta spec for behavior.

## Goals / Non-Goals

**Goals:**

- One data entry to add a project; all routes, cards and documentation pages derive from it.
- Documentation rendered with working tables, math, diagrams and links, from GitHub first and OSHWLab as fallback.
- Consistent card presentation between `/hardware/` and the homepage.
- Build-time fetching with an explicit failure only when no content source is usable.

**Non-Goals:**

- Editing or migrating the frozen blog, the Zola `rambrospcb` site, or existing model pages.
- Client-side fetching of source content at runtime.
- Supporting hosts other than GitHub and OSHWLab.
- Displaying OSHWLab reproduction cost.
- Rendering documentation with byte-for-byte source styling; only feature parity for content types is required.

## Decisions

### Data source and derived values

`src/data/hardware.ts` exports a typed array of project entries. `name` is required. An entry supplies a GitHub `link`, an `oshwlab` URL, or both; at least one is required. `projectId`, `tagline` and `thumbnail` are optional overrides. A GitHub link may be a repository URL or a README blob URL; owner, repository and branch are parsed from it (branch defaults to `main`, or is taken from a `blob/<branch>/` link). The raw README URL is `https://raw.githubusercontent.com/<owner>/<repo>/<branch>/README.md`. When there is no GitHub link, `projectId` must be supplied explicitly and derives from the OSHWLab path only as a last resort.

Precedence for every overlapping value is: explicit entry value, then GitHub-derived value, then OSHWLab-derived value. An OSHWLab value may come from the live page or its committed snapshot; the two are equivalent for precedence.

1. `projectId` = explicit override, else repository name from the GitHub link, else OSHWLab project slug.
2. `tagline` = explicit override, else GitHub repository description, else OSHWLab `introduction`, else GitHub README H1 text after the leading `<name> - ` separator. The README H1 is deliberately the last fallback for taglines only; other fields keep GitHub ahead of OSHWLab.
3. `thumbnail` = explicit override, else first image in the GitHub README, else OSHWLab `thumb`.

No page file is created per project: `getStaticPaths()` in `src/pages/hardware/[projectId].astro` generates routes from the same array. Alternatives considered: requiring explicit values for every field, rejected because it adds manual copying to each new entry; a content collection with one Markdown file per project, rejected because it requires a local file and duplicates source content.

### Optional OSHWLab metadata and content

An entry may include `oshwlab: https://oshwlab.com/<username>/<project-path>`. At build time the helper fetches that public page and extracts the project object from the Next.js RSC `self.__next_f.push` chunks by matching its `path` to the URL pathname. Scraped fields include `introduction`, `created_at`, `oshwhub_publish_at` (the page's displayed "Update time"), `updated_at` (last editor save), `license`, `thumb`, `thumb_3d`, and the document `content` with its `text_editor_type`. Reproduction cost is ignored.

When OSHWLab data is present, a detail page shows a metadata row with Created, Updated and License. Scraped strings are rendered as escaped text, never as raw HTML, and no OSHWLab requests are made at runtime.

The `content` field is a documentation source, used only when no GitHub README is available. When `text_editor_type` is `markdown`, it goes through the same remark/rehype pipeline as a README. When it is `html`, the HTML is sanitized before injection. Relative links in OSHWLab content are resolved against the OSHWLab project URL.

This is an internal Next.js payload rather than a documented API. Parse defensively, keep every field optional, and log a warning rather than failing the build when the page changes or cannot be parsed; GitHub sources remain preferred and sufficient for seed projects.

### OSHWLab snapshot fallback

Because OSHWLab is an unversioned internal page format that may be unavailable at a later build, a committed snapshot is the last-resort source for OSHWLab data only. GitHub is never snapshotted: live GitHub stays first, and a failed GitHub fetch still falls through to live OSHWLab or its snapshot.

Each entry with an `oshwlab` URL has `src/data/snapshots/{projectId}.json` containing `fetchedAt`, the page URL, `introduction`, `created_at`, `oshwhub_publish_at`, `license`, `thumb`, `content` and `text_editor_type`. Raw content is stored with its source URL so relative-link rewriting still uses the OSHWLab base; rendered HTML is not stored.

Resolution for OSHWLab data is live fetch and parse first, then the snapshot with a warning that logs `fetchedAt`. Snapshot data is escaped and sanitized exactly like live data. `npm run refresh:hardware` fetches all configured OSHWLab URLs and rewrites the snapshot files; the operator commits the result.

### Project dates

Created is OSHWLab `created_at` only; no Created value is shown when there is no OSHWLab source or snapshot. Updated is the later of OSHWLab `oshwhub_publish_at` (live page or snapshot) and the GitHub repository `pushed_at` from the existing repo metadata response. GitHub `created_at` is repository creation, not project creation, and is never used.

If GitHub metadata cannot be read, or there is no GitHub link, the OSHWLab value stands. Both timestamps are UTC, compared as `Date` objects and displayed with the existing UTC formatter. `pushed_at` reflects pushes to any branch; querying the default branch's latest commit was rejected because it adds an API call and rate-limit exposure.

### Content rendering pipeline

A helper module fetches the GitHub README with `fetch` during `astro build`. If a project has no GitHub link, or the README cannot be retrieved, it falls back to OSHWLab `content` when available. Markdown is converted through unified/remark/rehype with GFM, math and KaTeX plugins, returning an HTML string injected into the layout. Math is fully resolved at build time. Packages are declared explicitly rather than relying on transitive dependencies. If neither source yields usable content, the build fails with an error naming the project and both attempted sources. Alternative considered: calling the GitHub Markdown API, rejected because it does not resolve math or diagrams and adds an API dependency.

### Mermaid diagrams

Fenced `mermaid` code blocks are converted to `<pre class="mermaid">` elements during markdown processing, with the diagram source kept as text. A page-scoped Astro `<script>` imports `mermaid` from npm, initializes it with `startOnLoad: false`, and renders those elements. This is the documented exception to the static-first convention. Alternative considered: CDN ESM imports, rejected because of runtime availability and version drift; all-client-side rendering was rejected because it removes static HTML content from the build.

### Link sanitization and rewriting

Source HTML is sanitized before injection. Relative HTTP(S)-less links in rendered content are rewritten against the source that supplied it: GitHub blob URLs (`https://github.com/<owner>/<repo>/blob/<branch>/...`) and raw image URLs for README content; the OSHWLab project URL for OSHWLab content. External URLs, anchors and mail links are left unchanged.

### Card reuse

A `ProjectCard.astro` component renders thumbnail, name and tagline for both `/hardware/` and the homepage "Popular Hardware" section, with a link target supplied by the caller. Alternative considered: duplicating the homepage card markup, rejected because the two grids must stay visually consistent as styles change.

### Navigation

`Navbar.astro` gains a PCBs link in its desktop and mobile variants, pointing at `/hardware/`. Its existing `docsLink` prop is unchanged.

### Listing controls

The `/hardware/` index renders every resolved project as static card markup. A page-scoped inline script adds a text input and a sort select as progressive enhancement: search matches name, tagline and projectId case-insensitively; sort options are Created (newest first, default) and Updated (newest first). Projects without the selected date sort last, and ties fall back to name A-Z. There is no pagination: all projects stay in the DOM and are visible without JavaScript. No new dependencies are required.

### Description gallery

A local rehype transform groups runs of three or more consecutive image-only paragraphs in the rendered description into a `<div class="hardware-gallery">` of figures. Runs of two or fewer images remain unchanged. The grid uses two columns on small screens and three from `md` up. Clicking a gallery image opens a native `<dialog>` lightbox showing the larger image; a small page-scoped script handles open, close and Escape. The transform runs after URL rewriting and sanitization so rewritten sources are kept. Card thumbnails and single images are unaffected.

### Nomenclature

The data file, TypeScript interfaces, resolver, card props, both hardware pages, homepage section, snapshot helper and dynamic route file use `project_name`, `project_id`, `summary` and `description`. The route file becomes `[project_id].astro`; URLs stay `/hardware/<value>` because the parameter value is unchanged. Visible text uses "Summary" for the short project text and "Description" for the document body. Derivation rules and precedence are unchanged; this is a rename only.

### Card thumbnails

`ProjectCard.astro` uses `aspect-[3/2]` with `object-cover` instead of the current fixed `h-40`, so `/hardware/` and the homepage Popular Hardware cards keep a 3:2 ratio at every breakpoint, including the no-image fallback.

## Risks / Trade-offs

- [GitHub unavailable during build] → try OSHWLab content when configured; fail only when no content source works, naming both attempted sources.
- [GitHub API rate limit for metadata lookup] → map `secrets.HARDWARE_GITHUB_TOKEN || secrets.GITHUB_TOKEN` into the `withastro/action@v6` build step. An optional user PAT stored as `HARDWARE_GITHUB_TOKEN` gives 5,000 REST requests/hour; the automatic Actions token gives 1,000/hour per repository; unauthenticated is 60/hour. The user configures the secret on GitHub and its value is never stored in the repository. Skip the repo metadata call when the entry has an explicit tagline and no OSHWLab source or snapshot, since neither description nor `pushed_at` affects output. Otherwise keep one call per GitHub-linked project and retain graceful degradation on failure.
- [Repository without a description] → use OSHWLab `introduction` first, then the GitHub README H1 as the last tagline fallback, so both seed projects work with only core fields.
- [Mermaid bundle size] → the script is imported only by project detail pages, not site-wide; math remains static HTML.
- [Raw HTML in source content] → sanitize before injection and allow only safe attributes and classes needed by Mermaid containers.
- [OSHWLab unavailable at build time] → fall back to the committed snapshot and warn with `fetchedAt`; GitHub remains preferred and sufficient for seed projects.
- [OSHWLab payload changes] → all scraped fields are optional; a parse failure uses the snapshot, and `npm run refresh:hardware` restores it when the format is readable again.
- [Conflicting source values] → precedence is explicit value, GitHub value, OSHWLab value; GitHub always wins over OSHWLab.
- [Non-`main` default branch] → accept a README blob URL on that branch in `link`; no extra data field needed.
- [Thumbnail images hosted on GitHub] → cards load images from `raw.githubusercontent.com` at runtime; a missing GitHub image falls back to OSHWLab `thumb`.

## Migration Plan

No existing route changes. After implementation, a normal merge to `main` triggers the existing Pages workflow, which generates `/hardware/`, both project pages and the updated homepage/navbar. Rollback is a revert of the site commit; no data migration or external state is involved.

## Open Questions

None. Unknowns that would change the data shape or task breakdown were resolved above.
