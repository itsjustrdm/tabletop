# web-public

`web-public` is a stakeholder-facing, read-only dashboard for exercises, gamedays, and major event execution.

The core idea is simple:

- A Major Incident Manager or event owner authors structured Markdown.
- That content is rendered into a polished, enterprise-style landing page.
- Stakeholders get a single clear view of the plan, timeline, owners, dependencies, and current posture.

This repository starts with the operating model and content structure first. Application code comes after the information architecture is stable.

## MVP framing

This is not a generic note renderer.

This project is intended to become:

- a presentation layer for exercises and gamedays
- a planning surface for go-lives and major technical events
- a read-only visibility layer for leaders and stakeholders

For the MVP, the priority is the stakeholder experience:

- clean, high-signal dashboards
- consistent event templates
- clear ownership and status views
- no editing in the web UI

Obsidian can remain the authoring tool, but this repository does not depend on an Obsidian plugin to deliver value.

## Design principles

- Markdown is the source of truth.
- Frontmatter carries structured metadata.
- The web output is read-only and optimized for fast situational awareness.
- Content structure comes before app complexity.
- Everything should be able to run as a self-contained containerized app.

## Repository layout

```text
.
|-- README.md
|-- .gitignore
|-- apps/
|   `-- web-public/
|       `-- README.md
|-- content/
|   |-- events/
|   |   `-- .gitkeep
|   `-- templates/
|       `-- tabletop-template.md
`-- docs/
    |-- INSTRUCTIONS.md
    |-- architecture.md
    |-- content-model.md
    `-- stakeholder-experience.md
```

## Near-term goals

1. Lock the content model for exercises, gamedays, and event planning.
2. Define the stakeholder dashboard sections.
3. Build a renderer that turns Markdown plus frontmatter into a polished web experience.
4. Package the app for Podman-based local and hosted deployment.

## Current MVP

The first working app now lives in [apps/web-public](/Users/rdm/Documents/tabletop/apps/web-public/README.md).

Quick preview:

```bash
node apps/web-public/src/build.js
```

Then open:

- `apps/web-public/dist/index.html`

That build now generates a small static site from the markdown source in `content/events/`, including a landing page plus event detail pages.

Container path:

```bash
cd apps/web-public
podman compose up --build
```

## Deferred work

- editing workflows inside the web UI
- Obsidian plugin automation
- Git-based one-click publishing
- JWT, SSO, and Authentik-backed access control

Those are valid future directions, but they are intentionally out of scope for the first milestone.
