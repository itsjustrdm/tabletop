# Instructions

## Purpose

Use this repository to define and build `web-public`, a read-only stakeholder dashboard generated from structured Markdown.

The first job of this repository is to make the concept concrete before implementation expands:

- what content exists
- how that content is structured
- what stakeholders need to see
- how the rendered output should behave

## Working rules

- Treat Markdown as the authoring source of truth.
- Prefer stable conventions over clever formatting.
- Keep the stakeholder web experience read-only.
- Separate authoring concerns from presentation concerns.
- Do not assume authentication is part of the MVP.

## Content expectations

Each exercise, gameday, or event plan should eventually carry:

- event title
- event type
- status
- owner
- stakeholders
- critical dates and times
- scope
- risks
- dependencies
- communications plan
- decision log
- timeline or runbook sections

Use frontmatter for structured fields and Markdown headings for narrative sections.

## Implementation expectations

When app code is added later:

- keep the app self-contained
- make local development container-friendly
- prefer a straightforward build and deploy path
- avoid coupling the renderer to Obsidian-specific internals

## Non-goals for now

- no live editing in the stakeholder UI
- no workflow engine
- no chat features
- no plugin-specific logic in the core renderer

## Definition of success for MVP

Success means a MIM can maintain an event plan in Markdown and stakeholders can open a single page that gives them fast, confident situational awareness.
