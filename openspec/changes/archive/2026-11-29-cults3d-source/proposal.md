# Proposal: Cults3D Source

## Why

The models portfolio currently sources live data only from Printables. RamBros also publishes 61 models on Cults3D, including designs not present on Printables. Cults3D HTML is Cloudflare-gated, but its official GraphQL API provides descriptions, metadata and images with an API key.

## What Changes

- Add `cults3d` as a supported model source URL alongside Printables, MakerWorld and Thingiverse.
- Match the 61 Cults3D creations against the existing registry by normalized name/slug, attach Cults3D URLs to matching models, and add Cults3D-only models as new registry entries with ids derived from their Cults3D slugs.
- Read Cults3D data at build time from `https://cults3d.com/graphql` using `CULTS3D_USERNAME` and `CULTS3D_API_KEY` supplied as Actions secrets. No credentials are stored in the repository.
- Place Cults3D after Printables and before MakerWorld in source precedence for derived fields; Thingiverse remains link-only.
- Render Cults3D markdown descriptions through the existing sanitizing markdown pipeline, with relative URLs resolved against the Cults3D model URL.
- Include Cults3D data in existing snapshots and regenerate them with `npm run refresh:models`.
- Show Cults3D in the Source metadata row.

## Capabilities

### New Capabilities

- None.

### Modified Capabilities

- `models-portfolio`: additional source, precedence, description rendering, metadata and snapshot behavior.

## Impact

- Modified files: `src/data/models.ts`, `src/lib/models.ts`, `.github/workflows/deploy.yml`, `src/data/model-snapshots/*.json`.
- GitHub Actions secrets `CULTS3D_USERNAME` and `CULTS3D_API_KEY` are already configured on the repository.
- Build pipeline gains authenticated Cults3D API calls with non-fatal failure handling and rate-limit awareness.
