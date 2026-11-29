# hardware-portfolio Specification

## Purpose

Presents PCB projects from GitHub and OSHWLab as a browsable portfolio with one detail page per project, preferring GitHub content while allowing OSHWLab to fill gaps.

## Requirements

### Requirement: Hardware project listing

The site SHALL provide a listing at `/hardware/` showing every registered PCB project with its thumbnail, project name and summary.

#### Scenario: User opens the hardware listing
- **WHEN** a user navigates to `/hardware/`
- **THEN** the page displays one card for each registered project, with thumbnail, project name and summary

#### Scenario: Project added to the data source
- **WHEN** a project entry is added with project_name and at least one source URL
- **THEN** the next site build adds a card for that project to `/hardware/`

### Requirement: Per-project detail route

Each registered project SHALL have a detail page at `/hardware/{project_id}` derived from its source URLs, showing its project_name, summary and description.

#### Scenario: User opens a known project
- **WHEN** a user navigates to `/hardware/miniata`
- **THEN** the page displays the Miniata project_name, summary and description

#### Scenario: User opens an unknown project
- **WHEN** a user navigates to `/hardware/{project_id}` for an unregistered id
- **THEN** the site returns a not-found response

### Requirement: Derived project fields

The site SHALL derive a project's id, summary and thumbnail from its source URLs, with explicit entry values taking precedence over every derived value. GitHub values take precedence over OSHWLab values, except that the GitHub README H1 is the final summary fallback.

#### Scenario: Minimal GitHub entry
- **WHEN** an entry supplies only project_name and a GitHub link
- **THEN** the project_id is the repository name, the summary is the GitHub description, and the thumbnail is the first GitHub README image

#### Scenario: Summary fallback order
- **WHEN** a project has no GitHub description
- **THEN** the summary is taken from OSHWLab `introduction` when present, and from the GitHub README H1 only when neither a description nor an OSHWLab summary exists

#### Scenario: OSHWLab-only entry
- **WHEN** an entry supplies project_name and an OSHWLab URL with no GitHub link
- **THEN** the project_id is taken from an explicit override, and the summary and thumbnail come from OSHWLab

#### Scenario: Explicit overrides
- **WHEN** an entry supplies project_id, summary or thumbnail values
- **THEN** each supplied value is used instead of any derived value

### Requirement: Documentation content source

A detail page SHALL render documentation from the GitHub README when one is available, and SHALL use the OSHWLab page content only when no GitHub README is available.

#### Scenario: GitHub README available
- **WHEN** a project has a GitHub README and also has an OSHWLab page
- **THEN** the detail page renders the GitHub README and does not use OSHWLab content for the body

#### Scenario: GitHub README unavailable
- **WHEN** a project has no GitHub README but has an OSHWLab page with markdown content
- **THEN** the detail page renders that markdown content

#### Scenario: OSHWLab content is HTML
- **WHEN** the fallback OSHWLab content is HTML
- **THEN** the detail page renders it after sanitization without executing scripts

#### Scenario: Documentation changes at the source
- **WHEN** the preferred source content changes and the site is rebuilt
- **THEN** the detail page shows the updated content

### Requirement: Mathematical notation rendering

Inline and display mathematical notation in rendered documentation SHALL be displayed as typeset mathematics on the detail page.

#### Scenario: User views documentation containing equations
- **WHEN** a user opens `/hardware/miniata` and scrolls to a specification containing an equation
- **THEN** the equation is displayed as formatted mathematical notation and remains legible without client-side math rendering

### Requirement: Mermaid diagram rendering

Fenced Mermaid blocks in rendered documentation SHALL be displayed as rendered diagrams on the detail page, using colors appropriate to the active site theme.

#### Scenario: User views an architecture diagram
- **WHEN** a user opens `/hardware/fishyservo` and scrolls to a Mermaid architecture block
- **THEN** a rendered flowchart diagram is displayed instead of raw Mermaid source text

#### Scenario: Dark theme
- **WHEN** the active site theme is `rambros-dark`
- **THEN** diagrams are rendered with Mermaid's dark theme colors

#### Scenario: Light theme
- **WHEN** the active site theme is `rambros-light`
- **THEN** diagrams are rendered with Mermaid's default light theme colors

#### Scenario: Theme changed after render
- **WHEN** a user switches the site theme or the system preference changes
- **THEN** rendered diagrams are redrawn with the new theme without reloading the page

### Requirement: Relative link resolution

Relative links in rendered documentation SHALL resolve against the source that supplied the content, not against paths under `/hardware/`.

#### Scenario: Relative link in GitHub content
- **WHEN** a user clicks a relative link such as `firmware/README.md` in GitHub-sourced content
- **THEN** the browser opens that file in the GitHub repository

#### Scenario: Relative link in OSHWLab content
- **WHEN** a user clicks a relative link in OSHWLab-sourced content
- **THEN** the browser opens that link against the OSHWLab project URL

### Requirement: Thumbnail resolution

A listing card SHALL use an explicit thumbnail when supplied; otherwise it SHALL use the first image in the GitHub README, then the OSHWLab page thumbnail.

#### Scenario: Project supplies a thumbnail
- **WHEN** a registered project includes a thumbnail URL
- **THEN** its card displays the image at that URL

#### Scenario: GitHub README image available
- **WHEN** a project has no explicit thumbnail and its GitHub README contains an image
- **THEN** its card displays the first GitHub README image

#### Scenario: Only OSHWLab has an image
- **WHEN** a project has no explicit thumbnail and no GitHub README image, but its OSHWLab page supplies a thumbnail
- **THEN** its card displays the OSHWLab thumbnail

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

### Requirement: OSHWLab snapshot fallback

When a registered OSHWLab page cannot be fetched or parsed, the site SHALL use a committed snapshot of that page for OSHWLab fields and fallback content when one exists, and SHALL warn with the project id and snapshot time.

#### Scenario: Live OSHWLab unavailable, snapshot exists
- **WHEN** a project's OSHWLab fetch fails at build time and a snapshot exists
- **THEN** the build uses the snapshot for OSHWLab metadata and fallback content and warns with the snapshot timestamp

#### Scenario: No snapshot available
- **WHEN** a project's OSHWLab fetch fails and no snapshot exists
- **THEN** the build continues with GitHub-derived values when available, or fails under the content source failure requirement

#### Scenario: GitHub remains preferred
- **WHEN** GitHub README content is available and an OSHWLab snapshot exists
- **THEN** the detail page renders GitHub content and does not use the snapshot for the body

### Requirement: Content source failure

A build SHALL fail only when no usable documentation content is available from either source, and the error SHALL identify the project and the sources attempted.

#### Scenario: GitHub fails but OSHWLab succeeds
- **WHEN** a GitHub README cannot be retrieved but OSHWLab content is available
- **THEN** the build succeeds using OSHWLab content

#### Scenario: No source available
- **WHEN** neither GitHub nor OSHWLab yields documentation content
- **THEN** the build fails with an error naming the project and both attempted sources

### Requirement: Hardware project search

The `/hardware/` listing SHALL provide a text search matching project_name, summary and project_id case-insensitively, and SHALL display all projects when the query is empty.

#### Scenario: User searches for a project
- **WHEN** a user types a query in the hardware search input
- **THEN** only projects whose project_name, summary or project_id contains the query are visible

#### Scenario: No matches
- **WHEN** no project matches the query
- **THEN** the page shows a message stating that no projects match

#### Scenario: Query cleared
- **WHEN** a user clears the search input
- **THEN** all projects are visible again

### Requirement: Hardware project sorting

The `/hardware/` listing SHALL sort by last-updated date descending by default and SHALL offer a creation-date descending option. Projects without the selected date SHALL sort last, with project_name A-Z breaking ties.

#### Scenario: Default sort
- **WHEN** a user opens `/hardware/` with no sort choice
- **THEN** projects with update dates appear newest first and date-less projects appear last

#### Scenario: Created-date sort
- **WHEN** a user selects the created option
- **THEN** projects with creation dates appear newest first and date-less projects appear last

#### Scenario: Search and sort combined
- **WHEN** a user searches and then changes the sort option
- **THEN** the matching projects reorder according to the selected sort

### Requirement: Card thumbnail aspect ratio

Project cards SHALL display thumbnails at a 3:2 aspect ratio in both `/hardware/` and the homepage Popular Hardware grid.

#### Scenario: Thumbnail visible
- **WHEN** a project card renders with a thumbnail at any viewport width
- **THEN** the thumbnail area is 3:2 and the image covers it without distortion

#### Scenario: Thumbnail missing
- **WHEN** a project card renders without a thumbnail
- **THEN** the fallback text is shown inside a 3:2 area

### Requirement: Description image gallery

The site SHALL group runs of three or more consecutive images in a project description into a responsive gallery. Every image in a project description SHALL open a lightbox showing the larger image.

#### Scenario: Three or more consecutive images
- **WHEN** a description contains three or more consecutive image paragraphs
- **THEN** those images are displayed together in a two-column grid on small screens and a three-column grid from md up

#### Scenario: Two consecutive images
- **WHEN** a description contains exactly two consecutive image paragraphs
- **THEN** they remain normal inline images that open the lightbox when activated

#### Scenario: Single image
- **WHEN** a description contains a single image
- **THEN** it remains inline and opens the lightbox when activated

#### Scenario: Lightbox
- **WHEN** a user activates any image in the description
- **THEN** a dialog opens with the larger image and can be closed with Escape or a close control

### Requirement: Hardware project vocabulary

The hardware pages SHALL label the short project text as Summary and the document body as Description, and project routes SHALL use project_id values.

#### Scenario: Project card
- **WHEN** a user views a hardware project card
- **THEN** it shows the project_name and its Summary

#### Scenario: Project detail page
- **WHEN** a user views a project detail page
- **THEN** the page shows the Summary and a Description section containing the rendered document

#### Scenario: Project URL
- **WHEN** a user opens a project at `/hardware/{project_id}`
- **THEN** the route uses the project_id value and displays that project

### Requirement: Hardware navigation entry

The navigation bar SHALL include a **PCBs** link to `/hardware/` on both desktop and mobile layouts.

#### Scenario: User looks for hardware work in the navigation
- **WHEN** a user views the site navigation at any supported viewport width
- **THEN** a PCBs link is present and points to `/hardware/`

### Requirement: Homepage Popular Hardware section

The homepage SHALL include a "Popular Hardware" section styled like the Featured Models grid, with cards linking to project detail pages.

#### Scenario: User browses hardware from the homepage
- **WHEN** a user scrolls to the Popular Hardware section on `/`
- **THEN** project cards with thumbnails, project names and summaries are shown, each linking to its `/hardware/{project_id}` page
