# Spec Delta

## MODIFIED Requirements

### Requirement: Optional OSHWLab metadata

When a project entry supplies an OSHWLab URL, the site SHALL scrape that public project page at build time and show its creation time, publish/update time, license and source links on the detail page. The metadata row SHALL include a Source entry linking to the OSHWLab page and, when a GitHub link exists, to the GitHub repository.

#### Scenario: Project with an OSHWLab link
- **WHEN** a project entry includes an OSHWLab URL
- **THEN** the detail page shows the project's creation time, publish/update time, license and a Source entry linking to the OSHWLab page

#### Scenario: Project with both sources
- **WHEN** a project entry includes both a GitHub link and an OSHWLab URL
- **THEN** the Source entry shows both the GitHub and OSHWLab links

#### Scenario: Reproduction cost omitted
- **WHEN** an OSHWLab page reports a reproduction cost
- **THEN** no reproduction cost is displayed on the hardware listing or detail page

#### Scenario: OSHWLab unavailable or changed
- **WHEN** the OSHWLab page cannot be fetched or its metadata cannot be parsed
- **THEN** the site builds without OSHWLab metadata and continues to use GitHub derived values

### Requirement: Project dates

The site SHALL show Created from OSHWLab `created_at` only, and Updated from the later of OSHWLab `oshwhub_publish_at` and the GitHub repository `pushed_at` when both are available. Both values SHALL be displayed as date only with an ordinal day, such as `26th Jan, 2026`, without a time component.

#### Scenario: OSHWLab update is newer
- **WHEN** OSHWLab publish time is later than GitHub pushed_at
- **THEN** the detail page shows the OSHWLab time as Updated in date-only form

#### Scenario: GitHub push is newer
- **WHEN** GitHub pushed_at is later than OSHWLab publish time
- **THEN** the detail page shows the GitHub time as Updated in date-only form

#### Scenario: GitHub metadata unavailable
- **WHEN** the GitHub repository metadata cannot be read
- **THEN** the detail page shows the OSHWLab publish time as Updated in date-only form

#### Scenario: No OSHWLab source
- **WHEN** a project has no OSHWLab URL and no snapshot
- **THEN** no Created or Updated date is displayed

#### Scenario: Date formatting
- **WHEN** a Created or Updated date is displayed
- **THEN** it uses an ordinal day and abbreviated month with a four-digit year and no time
