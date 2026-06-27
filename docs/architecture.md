# Architecture Outline

## System concept

`web-public` has two distinct surfaces:

1. Authoring surface
2. Stakeholder surface

The authoring surface can be Obsidian or any Markdown-capable workflow.
The stakeholder surface is a polished, read-only web page or dashboard.

## MVP architecture

### Inputs

- Markdown files
- YAML frontmatter
- optional linked assets

### Processing

- parse frontmatter
- parse Markdown body
- map structured sections into dashboard components
- generate or serve a read-only web representation

### Outputs

- stakeholder landing page
- event-specific dashboard views
- printable or presentable summaries later

## Future architecture direction

Later additions may include:

- Git-triggered publish workflows
- containerized build jobs
- JWT and SSO
- Authentik integration
- role-based views

These should remain additive. The core content model should stay valid without them.

