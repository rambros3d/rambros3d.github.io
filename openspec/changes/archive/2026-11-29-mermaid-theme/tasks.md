# Tasks: Mermaid Theme

## 1. Theme-aware rendering

- [x] 1.1 Update the page-scoped Mermaid script in `src/pages/hardware/[project_id].astro` to initialize with Mermaid's `dark` theme when `document.documentElement.dataset.theme` is `rambros-dark` and `default` otherwise; verify the selected theme in a headless browser for both site themes.
- [x] 1.2 Add a `MutationObserver` on the root element's `data-theme` attribute that re-initializes Mermaid and re-renders the same diagram nodes; verify diagrams are redrawn after a theme toggle without a page reload.
- [x] 1.3 Clear Mermaid processing markers before re-running so diagrams are not skipped; verify no duplicate SVG is appended.

## 2. Verification

- [x] 2.1 Run `npm run check` and `npm run build`; verify both project detail pages still render their diagrams.
- [x] 2.2 Inspect rendered diagrams in headless Chromium under `rambros-dark` and `rambros-light`; verify dark mode uses light text/lines, light mode uses the default palette, and toggling switches colors without reload.
- [x] 2.3 Run `openspec validate mermaid-theme --strict`.
