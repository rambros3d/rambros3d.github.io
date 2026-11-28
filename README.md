# RamBros 3D website

Static site for RamBros 3D open-source 3D printable scale models. Built with Astro 6, Starlight, Tailwind CSS 4, and DaisyUI 5. Deployed to GitHub Pages at `rambros3d.com`.

## Requirements

- Node.js 22.12 or newer.
- Git submodules initialized for `public/rambros`.

## Commands

| Command | Action |
| --- | --- |
| `npm install` | Install dependencies |
| `git submodule update --init --recursive` | Fetch the `public/rambros` assets |
| `npm run dev` | Start dev server on `localhost:4321` |
| `npm run build` | Build to `dist/` |
| `npm run check` | Run `astro check` type diagnostics |
| `npm run preview` | Preview the built site |
| `./run.sh` | Initialize submodules and start dev server on port 8686 |

## Structure

| Path | Contents |
| --- | --- |
| `src/pages/` | Landing pages, blog routes, RSS feed |
| `src/content/docs/` | Starlight documentation: home, railway, trucks |
| `src/content/blog/` | Blog posts; do not edit post content |
| `src/components/` | Astro components, including Starlight overrides |
| `src/layouts/` | `LandingLayout.astro`, `BlogPost.astro` |
| `src/styles/` | Global, blog, Starlight, and theme styles |
| `public/` | Static images, logos, theme scripts, CNAME |
| `themes/` | DaisyUI theme sources |
| `openspec/` | Specifications and change archive |

See `AGENTS.md` for conventions and the engineering tone policy.
