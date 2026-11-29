# models-portfolio Specification

## Purpose

Presents 3D printable models from Printables, MakerWorld and Thingiverse as a browsable portfolio with one detail page per model, using Printables as the preferred live content source.

## Requirements

### Requirement: Model listing

The site SHALL provide a listing at `/models/` showing every registered model with its thumbnail, model name and summary.

#### Scenario: User opens the models listing
- **WHEN** a user navigates to `/models/`
- **THEN** the page displays one card for each registered model, with thumbnail, model_name and summary

#### Scenario: Model added to the registry
- **WHEN** a model entry is added with model_id, model_name and at least one source URL
- **THEN** the next site build adds a card for that model to `/models/`

### Requirement: Per-model detail route

Each registered model SHALL have a detail page at `/models/{model_id}` showing its model_name, summary, metadata and description.

#### Scenario: User opens a known model
- **WHEN** a user navigates to `/models/{model_id}` for a registered model
- **THEN** the page displays that model's name, summary, metadata row and description

#### Scenario: User opens an unknown model
- **WHEN** a user navigates to `/models/{model_id}` for an unregistered id
- **THEN** the site returns a not-found response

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

### Requirement: Description image gallery

The site SHALL group runs of three or more consecutive images in a description into a responsive gallery. Every image in a description SHALL open a lightbox showing the larger image.

#### Scenario: Three or more consecutive images
- **WHEN** a description contains three or more consecutive image paragraphs
- **THEN** those images are displayed together in a responsive grid

#### Scenario: Any description image
- **WHEN** a user activates any image in the description
- **THEN** a dialog opens with the larger image and can be closed with Escape or a close control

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

### Requirement: Search, sorting and card ratio

The `/models/` listing SHALL provide case-insensitive search across model_name, summary and model_id, and a sort control defaulting to last-updated descending with a created-date option. No pagination SHALL be used. Cards SHALL display thumbnails at a 3:2 aspect ratio.

#### Scenario: Search and sort
- **WHEN** a user types a query and changes the sort option
- **THEN** matching models are shown in the selected order

#### Scenario: Default sort
- **WHEN** a user opens `/models/` with no sort choice
- **THEN** models with update dates appear newest first and date-less models appear last

#### Scenario: Thumbnail ratio
- **WHEN** a model card renders at any viewport width
- **THEN** its thumbnail area is 3:2

### Requirement: Navigation and homepage section

The navigation bar SHALL include a Models link on desktop and mobile, and the homepage SHALL include a "Popular Models" section with cards linking to model detail pages.

#### Scenario: Navigation
- **WHEN** a user views the navigation at any supported viewport width
- **THEN** a Models link pointing to `/models/` is present

#### Scenario: Homepage section
- **WHEN** a user scrolls to Popular Models on `/`
- **THEN** model cards with thumbnails, names and summaries are shown, each linking to its detail page

### Requirement: Model vocabulary

The models pages SHALL use model_id, model_name, summary and description as their naming, with Summary and Description as visible labels.

#### Scenario: Detail page labels
- **WHEN** a user opens a model detail page
- **THEN** the page shows Summary and Description labels

#### Scenario: Model URL
- **WHEN** a user opens `/models/{model_id}`
- **THEN** the route uses the model_id value and displays that model
