# Spec Delta

## MODIFIED Requirements

### Requirement: Mermaid diagram rendering

Fenced Mermaid blocks in rendered documentation SHALL be displayed as rendered diagrams on the detail page, using colors appropriate to the active site theme.

#### Scenario: User views an architecture diagram
- **WHEN** a user opens `/hardware/FishyServo` and scrolls to a Mermaid architecture block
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
