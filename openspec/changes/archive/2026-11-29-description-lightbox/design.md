# Design: Description Lightbox

## Context

Hardware detail pages render descriptions into a `.hardware-readme` container. A page-scoped script already binds a native `<dialog>` lightbox to images inside `.hardware-gallery`, which only exists for runs of three or more consecutive images. Single and paired images therefore cannot be enlarged. See proposal.md for motivation.

## Goals / Non-Goals

**Goals:**

- Bind the existing lightbox to every image in the description.
- Preserve the responsive gallery grid and dialog behavior.

**Non-Goals:**

- Adding a new lightbox implementation or dependencies.
- Changing image grouping, styling or source URLs.
- Changing images outside the description, such as card thumbnails.

## Decisions

### Selector scope

Replace the `.hardware-gallery img` binding with `.hardware-readme img`. This includes gallery images, pairs and single images while excluding card thumbnails and lightbox UI. The existing handler remains: set `tabIndex`, copy `src` and `alt` into the dialog image, and open the dialog on click or Enter/Space.

### No duplicate handlers

The old gallery-specific binding is removed rather than kept alongside the broader binding, so an image in a gallery is not bound twice. The dialog close behavior is unchanged.

## Risks / Trade-offs

- [Broader selector catches unintended images] → scope to `.hardware-readme` and verify no thumbnails or UI images are affected.
- [Duplicate handlers on gallery images] → remove the old selector and verify a single click opens one dialog.

## Migration Plan

Deploy through the existing Pages workflow. No data, route or spec-structure migration is required.
