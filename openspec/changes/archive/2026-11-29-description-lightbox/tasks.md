# Tasks: Description Lightbox

## 1. Lightbox binding

- [x] 1.1 Replace the `.hardware-gallery img` binding in `src/pages/hardware/[project_id].astro` with `.hardware-readme img`; verify gallery images, two-image pairs and single images all receive one handler and card thumbnails do not.
- [x] 1.2 Verify keyboard activation with Enter and Space, Escape and close-button dismissal, and that a single click opens one dialog.

## 2. Verification

- [x] 2.1 Run `npm run check` and `npm run build`; verify both project pages still render their descriptions and galleries.
- [x] 2.2 Use headless Chromium to click a single image, a paired image and a gallery image on a project page; confirm each opens the lightbox with the correct image and closes as before.
- [x] 2.3 Run `openspec validate description-lightbox --strict`.
