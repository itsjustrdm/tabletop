# web-public app

This app renders structured Markdown into a stakeholder-facing, read-only dashboard for exercises, gamedays, and event operations.

The source of truth is simple Markdown in `content/events/*.md`.
The app can either serve those files dynamically or build them into a static multi-page site.

## Recommended model

Use the static build as the default publishing path.

- author content in Markdown
- build the site into `dist/`
- serve `dist/` from a small container

That keeps the published surface simple and makes the Podman image more self-contained.

## Local run

From the repository root:

```bash
node apps/web-public/src/server.js
```

Then open `http://localhost:3000`.

This mode reads the markdown source directly on each request.

If you want a static preview without a running server:

```bash
node apps/web-public/src/build.js
```

Then open `apps/web-public/dist/index.html`.

The build creates:

- `dist/index.html` as the dashboard landing page
- `dist/events/<slug>/index.html` for each markdown event file

To serve the built site locally:

```bash
node apps/web-public/src/static-server.js
```

## Podman run

From `apps/web-public`:

```bash
podman compose up --build
```

Then open `http://localhost:3000`.

The container now builds the static site first and then serves only the generated `dist/` output.

## Content source

The app reads:

- `content/events/*.md` first
- falls back to `content/templates/tabletop-template.md`

Markdown headings and frontmatter are mapped into dashboard sections.

## Current output

Demo content currently includes:

- `content/events/springfield-regional-flood-tabletop.md`
- `content/events/payments-platform-gameday-2026.md`
- `content/events/identity-eu-go-live-readiness.md`

You can replace those files or add additional event Markdown later.
