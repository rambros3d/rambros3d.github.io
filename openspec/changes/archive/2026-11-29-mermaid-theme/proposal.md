# Proposal: Mermaid Theme

## Why

Mermaid diagrams on hardware project pages currently use Mermaid's default palette with hardcoded dark text and black lines, which is poorly visible against the site's dark theme.

## What Changes

- Select Mermaid's built-in `dark` theme when the site theme resolves to `rambros-dark`, and the `default` theme otherwise.
- Re-render existing diagrams when the site theme changes, including system-preference changes.
- Keep the page-scoped Mermaid script and all other diagram behavior unchanged.

## Capabilities

### New Capabilities

- None.

### Modified Capabilities

- `hardware-portfolio`: Mermaid diagram rendering gains theme-aware colors.

## Impact

- Modified file: `src/pages/hardware/[project_id].astro` (Mermaid initialization and re-render observer).
- One delta spec updating the Mermaid diagram rendering requirement.
- No new dependencies.
