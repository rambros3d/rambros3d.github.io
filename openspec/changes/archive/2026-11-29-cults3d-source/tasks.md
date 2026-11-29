# Tasks: Cults3D Source

## 1. Registry and credentials

- [x] 1.1 Add `CULTS3D_USERNAME` and `CULTS3D_API_KEY` env mapping to the `withastro/action@v6` build step in `.github/workflows/deploy.yml`; verify the workflow YAML parses and no secret value appears in the repository.
- [x] 1.2 Extend the model registry type with an optional `cults3d` URL; match the 61 RamBros Cults3D creations to existing entries by normalized name/slug, add URLs to matches, and create Cults3D-only entries with slug-derived ids; verify no duplicate model_ids.

## 2. Resolver and snapshots

- [x] 2.1 Add a stub-testable Cults3D GraphQL client using Basic auth from environment variables; verify a 401 or missing credentials warns and leaves other sources usable.
- [x] 2.2 Derive summary, description, thumbnail, license and dates from Cults3D with Printables-first precedence; verify Cults3D markdown is converted and sanitized and relative links resolve against the Cults3D URL.
- [x] 2.3 Regenerate `src/data/model-snapshots/*.json` with raw Cults3D payloads where applicable; verify `npm run refresh:models` works with credentials and that fallback warns with `fetchedAt`.

## 3. Rendering and verification

- [x] 3.1 Ensure Source metadata shows Cults3D links and dates/license fall back correctly; verify created/updated remain ordinal date-only.
- [x] 3.2 Run `npm run check` and `npm run build`; verify all model routes still build, new Cults3D-only routes exist, and the sitemap includes them.
- [x] 3.3 Stub Cults3D failure and verify snapshot fallback; inspect built pages for sanitized descriptions and correct Source links.
- [x] 3.4 Run `openspec validate cults3d-source --strict`.
