# Design: Cults3D Source

## Context

The models portfolio resolves live data from Printables and falls back to committed snapshots. RamBros has 61 Cults3D creations. Cults3D HTML is Cloudflare-challenged, but its GraphQL API is reachable with Basic auth. See proposal.md for motivation and the delta spec for behavior.

## Goals / Non-Goals

**Goals:**

- Add Cults3D as a second live source and a Source link.
- Match existing models to Cults3D creations and add Cults3D-only models.
- Keep all credentials out of the repository.

**Non-Goals:**

- Scraping Cults3D HTML or using a reader proxy in CI.
- Redistributing Thingiverse content.
- Changing Printables-first precedence.

## Decisions

### API access

At build time, POST to `https://cults3d.com/graphql` with Basic auth from `process.env.CULTS3D_USERNAME` and `process.env.CULTS3D_API_KEY`. The deploy workflow maps GitHub Actions secrets with those names into the build step. No values are committed.

Verified queries:

- `user(nick: "RamBros") { creationsCount creations(limit: 100) { name(locale: EN) slug url(locale: EN) illustrationImageUrl publishedAt updatedAt license { spdxId } likesCount downloadsCount } }`
- `creation(slug: <slug>) { name(locale: EN) description(locale: EN) publishedAt updatedAt license { spdxId } illustrationImageUrl(version: DEFAULT) likesCount downloadsCount url(locale: EN) }`

`description` is markdown; render it with the existing markdown pipeline and rewrite relative URLs against the Cults3D model URL. Introspection confirmed `updatedAt`, not `modifiedAt`.

### Registry matching

Normalize names (lowercase, strip punctuation and extra whitespace) and slugs to match Cults3D creations to existing Printables entries. Add a `cults3d` URL to matched entries. For unmatched creations, add new entries with `model_id` derived from the Cults3D slug and no `printables` URL. Avoid duplicate ids. The source of truth remains `src/data/models.ts`.

### Precedence

Explicit entry value, then Printables, then Cults3D, then MakerWorld, then Thingiverse link-only. Cults3D is consulted when Printables data is absent or insufficient. Source links come from registry URLs, not API responses.

### Snapshots

The existing `src/data/model-snapshots/{model_id}.json` files gain a raw Cults3D payload when a `cults3d` URL exists. `npm run refresh:models` uses the same credentials. API failures are non-fatal warnings; GitHub Actions secret absence is treated like an API outage.

### Rate limits

Cults3D documents roughly 60 requests per 30 seconds and 500 per day. The resolver fetches Cults3D only for entries that declare a `cults3d` URL, with a single batched user query where possible and a conservative request count.

## Risks / Trade-offs

- [API key expiry] → builds continue from Printables and snapshots; warn clearly when Cults3D credentials are absent.
- [Name matching errors] → explicit registry overrides remain authoritative; unmatched creations become separate entries rather than being merged incorrectly.
- [Markdown differences] → use the existing sanitizer; no raw HTML injection.
- [Rate limits] → batch discovery and avoid per-model detail calls unless needed.

## Migration Plan

Add secrets, update registry, regenerate snapshots, build and deploy. Existing model URLs remain unchanged; new entries add new routes.
