# Design: Mermaid Theme

## Context

Hardware detail pages render Mermaid diagrams with a page-scoped script. The script currently calls `mermaid.initialize({ startOnLoad: false })` with no theme configuration, so Mermaid's default hardcoded palette is used in both site themes and dark-mode text is poorly visible. See proposal.md for motivation.

## Goals / Non-Goals

**Goals:**

- Use Mermaid's built-in `dark` theme for `rambros-dark` and `default` for `rambros-light`.
- Redraw diagrams when the active theme changes.

**Non-Goals:**

- Mapping DaisyUI color tokens into Mermaid `themeVariables`.
- Changing diagram content, layout or the page-scoped script pattern.
- Adding dependencies.

## Decisions

### Theme selection

The existing page-scoped script reads `document.documentElement.dataset.theme` and passes `theme: 'dark'` when it is `rambros-dark`, otherwise `theme: 'default'`, to `mermaid.initialize()`. No `themeVariables` are supplied; the user chose Mermaid's built-in palettes over token mapping.

### Theme change redraw

`public/theme.js` sets `data-theme` on the root element but emits no event. The Mermaid script therefore uses a `MutationObserver` on `document.documentElement` watching the `data-theme` attribute. When it changes, it re-initializes Mermaid with the new theme and calls `mermaid.run()` again for the same nodes. Any marker Mermaid sets on processed nodes is cleared before re-running so diagrams are redrawn rather than skipped.

## Risks / Trade-offs

- [Built-in palette differs from site tokens] → accepted in favor of a small, dependency-free change.
- [Re-running Mermaid on processed nodes] → clear processing markers before calling `mermaid.run()` again and verify in headless Chromium.
- [Rapid theme toggles] → re-render is triggered per attribute change; only a few diagrams are present per page.

## Migration Plan

Deploy through the existing Pages workflow. No data or route changes are involved.
