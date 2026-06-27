# Content Model

## Goals

The content model should be:

- easy for a MIM to author
- rigid enough for consistent rendering
- expressive enough for tabletop, gameday, and go-live planning

## Proposed file shape

Each event file should contain:

1. frontmatter for structured metadata
2. standard Markdown sections for human-readable content

## Example metadata fields

```yaml
---
title: "Q4 Payments Go-Live Tabletop"
slug: "q4-payments-go-live-tabletop"
event_type: "tabletop"
status: "draft"
owner: "Major Incident Manager"
audience:
  - "Engineering"
  - "Operations"
  - "Leadership"
start_at: "2026-10-22T13:00:00-05:00"
duration_minutes: 90
severity_model: "SEV-style"
---
```

## Proposed standard sections

- Overview
- Objectives
- Scope
- Participants
- Roles And Responsibilities
- Timeline
- Dependencies
- Risks And Failure Scenarios
- Communications Plan
- Decision Points
- Action Items
- Reference Material

## Rendering expectation

The renderer should not treat Markdown as a flat blob.
It should recognize and elevate standard sections into structured visual blocks where possible.
