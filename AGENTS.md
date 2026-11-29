# AGENTS.md

## Project Overview

RamBros 3D is a static website for open-source 3D printable scale models. It contains landing pages, a blog, and Starlight documentation.

Tech stack: Astro 6, Tailwind CSS 4, DaisyUI 5, MDX, Starlight 0.40, starlight-sidebar-topics.

## Engineering Tone

Use an objective, concise, technical tone in all UI text, documentation, tables, and diagrams.

- Do not use promotional superlatives or buzzwords, including: ultra-compact, high-performance, versatile, smart, blazing, revolutionary, seamless, effortless, cutting-edge, game-changing.
- State part numbers, measured parameters, electrical ratings, clock frequencies, tolerances, and operational facts directly.
- Use functional labels (Microcontroller, Motor Driver Stage, Position Sensing Interface, Host Bus Topology, Form Factor) instead of marketing banners.
- Do not use emojis in UI text, code, documentation, tables, logs, or commit messages. Use plain technical labels.

## Fonts

| Font | Use | Loaded by |
| --- | --- | --- |
| Belanosima | Headings | `LandingLayout.astro`, `BaseHead.astro`, Starlight |
| Inter | Body text | `LandingLayout.astro`, `BaseHead.astro` |
| Exo 2 | Hero tagline | `LandingLayout.astro`, `BaseHead.astro` |
| Changa | UI labels | `LandingLayout.astro`, `BaseHead.astro` |
| Martian Mono | Code | `LandingLayout.astro`, `BaseHead.astro` |
| Atkinson | Local font exposed as `--font-atkinson` | `BaseHead.astro`, `astro.config.mjs` |

Fonts other than Atkinson are requested from `api.fonts.coollabs.io`. Atkinson is bundled from `src/assets/fonts/`. The `@fontsource/belanosima` dependency is installed but not imported.

## Build and Commands

| Command | Action |
| --- | --- |
| `npm install` | Install dependencies |
| `npm run dev` | Start dev server on `localhost:4321` |
| `npm run build` | Build to `./dist/` |
| `npm run check` | Run `astro check` type diagnostics |
| `npm run preview` | Preview the built site |
| `run.sh` | Initialize submodules, then start dev server on port 8686 |

## Project Structure

```
src/
  assets/            Fonts and blog images
  components/        Astro components (Navbar, Footer, Gallery, starlight/)
  content/
    blog/            Blog posts (frozen; do not edit)
    docs/
      home/          Docs landing page
      railway/       Dragon Railway documentation
      trucks/        Dragon Trucks documentation
  layouts/           LandingLayout.astro, BlogPost.astro
  pages/             Routes: index, dragonrailway, dragonr1, x470, project30k, blog, rss.xml
  styles/            global.css, blog.css, starlight.css, themes.css
  content.config.ts  Blog and docs collection schemas
public/              Static images, logos, theme scripts, CNAME
themes/              DaisyUI theme sources: dark.css, light.css
openspec/            Specifications and archived changes
dist/                Build output; do not edit
```

`public/rambros` is a git submodule registered in `.gitmodules`.

## Conventions

- Pages: `.astro` files in `src/pages/`; the filename maps to the route.
- Docs: MDX in `src/content/docs/`, validated by Starlight `docsSchema`.
- Components: `.astro` files in `src/components/`.
- Static assets: `public/` or `src/assets/`.
- Styling: Tailwind 4 + DaisyUI. Global styles in `src/styles/global.css`; theme sources in `themes/`. Theme names are `rambros-dark` and `rambros-light` (see `public/theme.js`).

## Blog

Do not modify post content in `src/content/blog/`. Blog infrastructure is in scope: `src/pages/blog/`, `src/layouts/BlogPost.astro`, `src/styles/blog.css`, `src/components/BaseHead.astro`, `src/components/FormattedDate.astro`, `src/components/Gallery.astro`, and the `blog` collection in `src/content.config.ts`. The schema declares optional `tags`; render them without changing post files.

## Design Principles

- Static-first: prefer HTML and CSS; minimize JavaScript.
- Do not add JavaScript dependencies unless required.
- Exception: hardware project detail pages (`/hardware/{project_id}`) bundle a page-scoped Mermaid client script to render documentation diagrams. Math and all other content remain static HTML generated at build time. The script is loaded only on those detail pages, not site-wide.
- Hardware source policy: the GitHub README is the first documentation source; OSHWLab page content is used only when GitHub content is unavailable. Overlapping values follow explicit entry value, then GitHub-derived value, then OSHWLab-derived value, except that the GitHub README H1 is the final summary fallback.
- Hardware snapshots: each entry with an `oshwlab` URL has `src/data/snapshots/{project_id}.json` containing raw source content and its page URL, never rendered HTML. Run `npm run refresh:hardware` to rewrite snapshots from the live pages, then commit the result. A build uses the snapshot only when the live OSHWLab page fails and logs the snapshot `fetchedAt`. GitHub content is never snapshotted.
- GitHub metadata fetch policy: one repo API call supplies `description` and `pushed_at`. The deploy workflow maps an optional user PAT secret `HARDWARE_GITHUB_TOKEN` to `GITHUB_TOKEN`, falling back to the automatic `secrets.GITHUB_TOKEN`; the user configures the PAT value as a GitHub Actions secret and it is never stored in the repository. The automatic token allows 1,000 REST requests/hour per repository, a user PAT 5,000/hour, and unauthenticated requests 60/hour. Skip the call when an entry has an explicit summary and no OSHWLab URL or snapshot. On rate limits or failures, fall back to OSHWLab values or the README H1 for summaries and to the OSHWLab date for Updated; never fail the build for metadata.
- Model source policy: Printables is the preferred live content source for `/models/`, then Cults3D via its authenticated GraphQL API. Cults3D credentials come from `CULTS3D_USERNAME` and `CULTS3D_API_KEY`, mapped from Actions secrets into the build step; their values are never stored in the repository. Cults3D markdown descriptions are converted and sanitized, with relative links resolved against the Cults3D model URL. MakerWorld and Thingiverse URLs are Source links only; Thingiverse content is never rendered locally because its API terms prohibit redistribution. Explicit registry values override derived values.
- Model snapshots: each model has `src/data/model-snapshots/{model_id}.json` containing raw Printables and Cults3D payloads (when those sources are configured), source URL and `fetchedAt`, never rendered HTML. Run `npm run refresh:models` to rewrite snapshots, then commit the result. A build tries live sources first and uses a snapshot only on failure, logging a warning with `fetchedAt`.

## Adding Content

- Doc page: create an `.mdx` file in `src/content/docs/railway/` or `src/content/docs/trucks/` following Starlight conventions.
- New page: create an `.astro` file in `src/pages/`.
- Blog post: out of scope; do not edit post content.

## Site Config

- `astro.config.mjs`: `site: 'https://rambros3d.com'`, Starlight title `RamBros Docs`, sidebar topics from `starlight-sidebar-topics`.
- `public/CNAME`: `rambros3d.com`.
- Site title and description: `src/consts.ts`.
