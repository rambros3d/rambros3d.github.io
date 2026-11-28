# Proposal: Hardware Batch 2

## Why

The hardware portfolio currently lists only FishyServo and Miniata, while 21 further RamBros PCB projects exist on OSHWLab without GitHub repositories. The detail-page metadata also uses a source button rather than an inline source entry and shows timestamps where dates alone are sufficient.

## What Changes

- Add 21 OSHWLab-only projects to the registry. Each uses the OSHWLab project name and an explicit `project_id` derived from the URL slug; the opaque `project_hfthomfw` slug uses `karambit`.
- Generate a committed OSHWLab snapshot for each new project with `npm run refresh:hardware`.
- Replace the "Source repository" button on detail pages with a **Source** entry in the metadata row. The entry shows a GitHub link when a GitHub source exists and an OSHWLab link when an OSHWLab source exists; it shows both when both exist.
- Format Created and Updated as date only with an ordinal day, for example `26th Jan, 2026`. Times are no longer displayed.
- Keep the existing source precedence and date-selection rules unchanged.

## Capabilities

### New Capabilities

- None.

### Modified Capabilities

- `hardware-portfolio`: metadata row source links and date display format.

## Impact

- Modified files: `src/data/hardware.ts`, `src/pages/hardware/[project_id].astro`, date formatting helper in `src/lib/hardware.ts`, one delta spec.
- New files: 21 OSHWLab snapshot JSON files under `src/data/snapshots/`.
- Build pipeline: `npm run refresh:hardware` fetches the 21 new OSHWLab pages and writes snapshots. Existing GitHub-first behavior and snapshot fallback rules are unchanged.
