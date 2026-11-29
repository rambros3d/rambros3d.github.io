# Spec Delta

## MODIFIED Requirements

### Requirement: Derived model fields

The site SHALL derive a model's summary, thumbnail and description from its source URLs, with explicit entry values taking precedence over every derived value and Printables taking precedence over Cults3D, MakerWorld and Thingiverse.

#### Scenario: Printables model
- **WHEN** an entry supplies a Printables URL without explicit derived values
- **THEN** the summary, thumbnail and description come from Printables

#### Scenario: Cults3D model
- **WHEN** an entry has no Printables URL but has a Cults3D URL
- **THEN** derived fields come from Cults3D

#### Scenario: Explicit overrides
- **WHEN** an entry supplies summary, thumbnail or description overrides
- **THEN** each supplied value is used instead of any derived value

#### Scenario: Non-Printables source
- **WHEN** an entry has no Printables URL but has a MakerWorld or Thingiverse URL
- **THEN** the platform URL is shown as a Source link and missing derived fields fall back to explicit values or snapshot data

#### Scenario: Non-primary source
- **WHEN** an entry has only MakerWorld or Thingiverse URLs
- **THEN** the URL is shown as a Source link and missing derived fields fall back to explicit values or snapshot data

### Requirement: Description content source

A model detail page SHALL render the description from Printables HTML when available, then Cults3D markdown, then MakerWorld summary HTML when available. Thingiverse SHALL be link-only and its content SHALL NOT be redistributed.

#### Scenario: Printables description available
- **WHEN** a model has a Printables description
- **THEN** the detail page renders it after sanitization

#### Scenario: Cults3D description available
- **WHEN** no Printables description exists but Cults3D provides one
- **THEN** the detail page renders it after markdown conversion and sanitization

#### Scenario: Content changes at the source
- **WHEN** the preferred source description changes and the site is rebuilt
- **THEN** the detail page shows the updated description

### Requirement: Description rendering

Inline HTML and markdown in a description SHALL be converted and sanitized before injection, and relative links SHALL resolve against the source platform URL.

#### Scenario: Raw HTML in description
- **WHEN** a source description contains a script tag or inline handler
- **THEN** it is removed before rendering

#### Scenario: Relative link
- **WHEN** a description contains a relative link
- **THEN** it resolves against the platform URL that supplied the description

### Requirement: Model metadata

The detail page SHALL show Created, Updated, License and Source in a metadata row. Created SHALL come from the preferred source's publication date, Updated from its modification date, and Source SHALL link to every registered platform URL, including Cults3D.

#### Scenario: Metadata from Printables
- **WHEN** a model has Printables metadata
- **THEN** the row shows its first publication date, modification date, license and Source links

#### Scenario: Multiple source links
- **WHEN** a model has links on multiple platforms
- **THEN** the Source entry shows a link for each platform

#### Scenario: Metadata from Cults3D
- **WHEN** no Printables metadata exists but Cults3D metadata exists
- **THEN** the row shows the Cults3D publication date, update date, license and Source links

#### Scenario: Date format
- **WHEN** a Created or Updated date is displayed
- **THEN** it uses an ordinal day, abbreviated month and four-digit year with no time

### Requirement: Thumbnail resolution

A listing card SHALL use an explicit thumbnail when supplied; otherwise it SHALL use the Printables image, then the Cults3D illustration, then the MakerWorld cover URL.

#### Scenario: Explicit thumbnail
- **WHEN** a registry entry includes a thumbnail URL
- **THEN** its card displays that image

#### Scenario: Derived thumbnail
- **WHEN** no thumbnail is supplied and Printables provides an image
- **THEN** the card displays the Printables image

#### Scenario: Cults3D thumbnail
- **WHEN** no Printables image exists but Cults3D provides an illustration
- **THEN** the card displays the Cults3D illustration

### Requirement: Snapshot fallback

When a live source cannot be fetched or parsed, the site SHALL use a committed snapshot containing all configured sources for that model when one exists, and SHALL warn with the model_id and snapshot time.

#### Scenario: Live source unavailable
- **WHEN** a live source fetch fails and a snapshot exists
- **THEN** the build uses the snapshot and warns with its timestamp

#### Scenario: Cults3D unavailable
- **WHEN** the Cults3D API call fails
- **THEN** other sources remain usable and Cults3D data is omitted or taken from the snapshot

#### Scenario: No snapshot available
- **WHEN** a live source fails and no snapshot exists
- **THEN** the build fails with an error naming the model and the attempted source
