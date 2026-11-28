# Proposal: Description Lightbox

## Why

Only images in the 3+ gallery groups currently open a lightbox. Single images and two-image pairs in project descriptions cannot be enlarged, even though they use the same dialog pattern.

## What Changes

- Make every image in a project description open the existing lightbox, including single images and two-image pairs.
- Keep the responsive grid grouping for runs of three or more images unchanged.
- Keep the same dialog behavior: click or keyboard activation opens it, Escape and the close control dismiss it.

## Capabilities

### New Capabilities

- None.

### Modified Capabilities

- `hardware-portfolio`: description image gallery behavior gains lightbox access for all images.

## Impact

- Modified file: `src/pages/hardware/[project_id].astro` (lightbox event binding selector).
- One delta spec updating the description image gallery requirement.
- No new dependencies; no changes to image grouping or styles.
