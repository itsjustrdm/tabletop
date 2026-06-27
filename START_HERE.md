# Start Here

`web-public` is a Markdown-to-site publisher for stakeholder-facing exercises, gamedays, and event operations pages.

## Fastest way to see it

From the repository root:

```bash
node apps/web-public/src/build.js
node apps/web-public/src/static-server.js
```

Then open:

- `http://localhost:3000`

## Content model

Author new pages in:

- `content/events/*.md`

Each file becomes:

- one landing-page card
- one published event page under `dist/events/<slug>/index.html`

## Runtime choices

There are two modes:

1. Dynamic source mode

```bash
node apps/web-public/src/server.js
```

This reads the Markdown source directly at request time.

2. Static publish mode

```bash
node apps/web-public/src/build.js
node apps/web-public/src/static-server.js
```

This is the recommended publishing model.

## Container model

From `apps/web-public`:

```bash
podman compose up --build
```

The container builds the site and serves the generated static output.

## Why this stack is so small

This repo is intentionally not using a heavier React/Vite/Bolt-style stack yet.

The current goal is:

- portable Podman packaging
- Markdown as source of truth
- easy publishing
- minimal moving parts

If the product grows into richer interactivity, authenticated workflows, or authoring tools, moving to a heavier frontend stack will make sense.
