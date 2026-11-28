# Design: Hardware Batch 2

## Context

The `hardware-portfolio` capability is live and its main spec is in `openspec/specs/hardware-portfolio/`. The registry currently contains two GitHub-linked projects. Twenty-one further RamBros projects exist only on OSHWLab; their pages expose the project name, URL slug, metadata and either markdown or rich-text HTML content in the embedded Next.js payload. See proposal.md for motivation.

## Goals / Non-Goals

**Goals:**

- Add the 21 OSHWLab-only projects without changing source precedence or content resolution.
- Show source links inline in the metadata row instead of using a separate button.
- Display Created and Updated as dates only.

**Non-Goals:**

- Changing the GitHub-first rule, tagline/summary precedence, thumbnail fallback, snapshot fallback or gallery behavior.
- Mirroring OSHWLab images locally.
- Editing the archived change.

## Decisions

### Project identity

Each new entry supplies only `oshwlab`, `project_name` and an explicit `project_id`. Names were read from the OSHWLab project objects. `project_id` uses the URL slug so routes stay predictable; the opaque slug `project_hfthomfw` is mapped to `karambit`. No GitHub link is supplied, so content and metadata come from the live OSHWLab page or its committed snapshot.

### Snapshots

Running `npm run refresh:hardware` after the registry update writes `src/data/snapshots/{project_id}.json` for every new entry. Raw source content and the page URL are stored; rendered HTML is not. Four seed pages use `text_editor_type: richText`, which the existing HTML sanitization path handles. Build-time snapshot fallback and its warning behavior are unchanged.

### Metadata row source entry

The "Source repository" button is removed from the detail page header. The metadata row gains a **Source** item alongside Created, Updated and License. It renders an OSHWLab link whenever an OSHWLab source exists and a GitHub link whenever a GitHub link exists. Both are shown when both sources are present; each opens in a new tab with `rel="noopener"`.

### Date display

The existing UTC values are formatted with an ordinal day and abbreviated month: `26th Jan, 2026`. Suffix rules are `st`, `nd`, `rd`, then `th`, with the 11th-13th exception. No time component is displayed. The underlying date-selection rule (OSHWLab created_at for Created; later of OSHWLab publish time and GitHub pushed_at for Updated) is unchanged.

## Risks / Trade-offs

- [OSHWLab page unavailable at build] → existing snapshot fallback applies to all new projects.
- [Inconsistent project names] → names come from OSHWLab's embedded project object and are stored explicitly in the registry.
- [Opaque route slug] → `project_hfthomfw` is exposed as `/hardware/karambit`; all other ids match URL slugs.
- [Date-only ambiguity] → ordinal date removes time information; date-selection logic still uses full timestamps internally.

## Migration Plan

Add entries, run `npm run refresh:hardware`, commit snapshots, build, and deploy via the existing Pages workflow. URLs for existing projects are unchanged; the new projects add new routes.
