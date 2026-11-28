# Spec Delta

## MODIFIED Requirements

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
