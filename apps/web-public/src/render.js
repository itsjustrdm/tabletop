function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function renderParagraphs(text) {
  if (!text) {
    return "";
  }

  return text
    .split(/\n{2,}/)
    .map((paragraph) => `<p>${escapeHtml(paragraph).replaceAll("\n", "<br />")}</p>`)
    .join("");
}

function renderList(items, emptyText = "No entries yet.", className = "") {
  if (!items || items.length === 0) {
    return `<p class="empty">${escapeHtml(emptyText)}</p>`;
  }

  const listClass = className ? ` class="${className}"` : "";
  return `<ul${listClass}>${items
    .map((item) => `<li>${escapeHtml(item)}</li>`)
    .join("")}</ul>`;
}

function renderPersonaSelector() {
  return `
    <label class="persona-switcher" for="persona-select">
      <span>View As</span>
      <select id="persona-select" data-persona-select>
        <option value="executive">Executive</option>
        <option value="stakeholder">Stakeholder</option>
        <option value="operator">Operator</option>
      </select>
    </label>
  `;
}

function renderPersonaScript() {
  return `
    <script>
      (() => {
        const storageKey = "web-public-persona";
        const root = document.body;
        const select = document.querySelector("[data-persona-select]");
        const applyPersona = (persona) => {
          const next = persona || "executive";
          root.dataset.persona = next;
          if (select && select.value !== next) {
            select.value = next;
          }
          try {
            localStorage.setItem(storageKey, next);
          } catch {}
        };
        let initial = "executive";
        try {
          initial = localStorage.getItem(storageKey) || "executive";
        } catch {}
        applyPersona(initial);
        if (select) {
          select.addEventListener("change", (event) => {
            applyPersona(event.target.value);
          });
        }
      })();
    </script>
  `;
}

function layoutDocument(title, stylesheetPath, bodyClass, body) {
  return `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${escapeHtml(title)} | web-public</title>
    <link rel="stylesheet" href="${stylesheetPath}" />
  </head>
  <body id="top" class="${bodyClass}" data-persona="executive">
    ${body}
    ${renderPersonaScript()}
  </body>
</html>`;
}

function eventHref(slug, detailPathMode = "server") {
  return detailPathMode === "static"
    ? `events/${slug}/index.html`
    : `/events/${slug}/`;
}

function detailEventHref(slug, detailPathMode = "server") {
  return detailPathMode === "static"
    ? `../../events/${slug}/index.html`
    : `/events/${slug}/`;
}

function statusClass(tone) {
  if (tone === "healthy") return "healthy";
  if (tone === "watch") return "watch";
  if (tone === "review") return "review";
  if (tone === "draft") return "draft";
  return "default";
}

function renderLandingHero(events) {
  const total = events.length;
  const active = events.filter((event) => event.page.status.tone === "healthy").length;
  const watch = events.filter((event) => event.page.status.tone === "watch").length;

  return `
    <section class="landing-hero">
      <div>
        <p class="eyebrow">Stakeholder Operations Dashboard</p>
        <h1>Exercises, gamedays, and event operations in one read-only view.</h1>
        <p class="landing-copy">
          Markdown-authored plans become a clean internal site for leaders and stakeholders.
          The source stays simple. The published view stays high-signal.
        </p>
      </div>
      <div class="landing-stats">
        <article>
          <span class="stat-label">Active Views</span>
          <strong>${total}</strong>
        </article>
        <article>
          <span class="stat-label">On Track</span>
          <strong>${active}</strong>
        </article>
        <article>
          <span class="stat-label">Watch Items</span>
          <strong>${watch}</strong>
        </article>
      </div>
    </section>
  `;
}

function renderEventCards(events, detailPathMode) {
  return events
    .map(
      (event) => `
        <a class="event-card" href="${eventHref(event.slug, detailPathMode)}">
          <div class="event-card-top">
            <span class="card-type">${escapeHtml(event.page.eventType)}</span>
            <span class="status-chip status-${statusClass(event.page.status.tone)}">${escapeHtml(
              event.page.status.label
            )}</span>
          </div>
          <h2>${escapeHtml(event.page.title)}</h2>
          <p>${escapeHtml(event.page.summary)}</p>
          <dl class="event-meta">
            <div>
              <dt>Owner</dt>
              <dd>${escapeHtml(event.page.owner)}</dd>
            </div>
            <div>
              <dt>Schedule</dt>
              <dd>${escapeHtml(event.page.schedule)}</dd>
            </div>
            <div>
              <dt>Duration</dt>
              <dd>${escapeHtml(event.page.duration)}</dd>
            </div>
          </dl>
        </a>
      `
    )
    .join("");
}

function renderExecutiveStrip(event) {
  const topDecision =
    event.sections.decisions?.items?.[0] || "Confirm the next leadership decision checkpoint.";
  const topRisk =
    event.sections.risks?.items?.[0] || "No top risk recorded yet.";
  const topDependency =
    event.sections.dependencies?.items?.[0] || "No blocking dependency recorded yet.";

  return `
    <section class="briefing-strip persona-priority">
      <article class="briefing-card emphasis">
        <p class="card-kicker">Leadership Decision</p>
        <h3>${escapeHtml(topDecision)}</h3>
      </article>
      <article class="briefing-card">
        <p class="card-kicker">Top Risk</p>
        <h3>${escapeHtml(topRisk)}</h3>
      </article>
      <article class="briefing-card">
        <p class="card-kicker">Key Dependency</p>
        <h3>${escapeHtml(topDependency)}</h3>
      </article>
    </section>
  `;
}

function renderEventSection(title, subtitle, events, detailPathMode, id) {
  if (!events || events.length === 0) {
    return "";
  }

  return `
    <section class="landing-section event-section" id="${id}">
      <div class="section-header">
        <div>
          <p class="eyebrow">${escapeHtml(subtitle)}</p>
          <h2>${escapeHtml(title)}</h2>
        </div>
      </div>
      <div class="event-grid">
        ${renderEventCards(events, detailPathMode)}
      </div>
    </section>
  `;
}

export function renderLandingPage(events, detailPathMode = "server") {
  const exercises = events.filter((event) => event.page.eventType.toLowerCase().includes("exercise"));
  const gamedays = events.filter((event) => event.page.eventType.toLowerCase().includes("gameday"));
  const launches = events.filter(
    (event) =>
      event.page.eventType.toLowerCase().includes("go-live") ||
      event.page.eventType.toLowerCase().includes("readiness")
  );

  return layoutDocument(
    "web-public",
    "styles.css",
    "landing-page",
    `
      <div class="site-frame">
        <header class="site-topbar">
          <div class="topbar-left">
            <span class="brand-mark">web-public</span>
            <nav class="top-nav">
              <a class="active" href="#all-views">Dashboard</a>
              <a href="#exercises">Exercises</a>
              <a href="#gamedays">Gamedays</a>
              <a href="#launches">Launches</a>
            </nav>
          </div>
          <div class="topbar-right">
            ${renderPersonaSelector()}
            <span class="top-pill">Internal stakeholder view</span>
          </div>
        </header>

        ${renderLandingHero(events)}

        <section class="landing-section" id="all-views">
          <div class="section-header">
            <div>
              <p class="eyebrow">Published Views</p>
              <h2>Current demo events</h2>
            </div>
            <p class="section-note">Built directly from <code>content/events/*.md</code>.</p>
          </div>

          <div class="event-grid">
            ${renderEventCards(events, detailPathMode)}
          </div>
        </section>

        ${renderEventSection("Exercises", "Scenario planning", exercises, detailPathMode, "exercises")}
        ${renderEventSection("Gamedays", "Operational rehearsal", gamedays, detailPathMode, "gamedays")}
        ${renderEventSection("Launch Readiness", "Decision support", launches, detailPathMode, "launches")}
      </div>
    `
  );
}

function renderTimeline(blocks) {
  if (!blocks || blocks.length === 0) {
    return `<p class="empty">Add timeline checkpoints in the Markdown template.</p>`;
  }

  const highlightIndex = Math.min(2, Math.max(0, blocks.length - 1));

  return `
    <div class="timeline-track">
      ${blocks
        .map(
          (block, index) => `
            <article class="timeline-node ${index === highlightIndex ? "current" : ""}">
              <div class="timeline-dot"></div>
              <div class="timeline-time">${escapeHtml(block.title)}</div>
              <div class="timeline-title">${escapeHtml(
                block.text.split("\n")[0] || block.title
              )}</div>
              ${block.text && block.text.split("\n")[0] !== block.text
                ? `<div class="timeline-note">${escapeHtml(block.text).replaceAll("\n", "<br />")}</div>`
                : ""}
            </article>
          `
        )
        .join("")}
    </div>
  `;
}

function renderActionTable(items) {
  if (!items || items.length === 0) {
    return `<p class="empty">No action items yet.</p>`;
  }

  return `
    <table>
      <thead>
        <tr>
          <th>Item</th>
          <th>Owner</th>
          <th>Status</th>
        </tr>
      </thead>
      <tbody>
        ${items
          .map((item, index) => {
            const owner = index % 3 === 0 ? "Operations" : index % 3 === 1 ? "Comms" : "MIM";
            const status = index % 3 === 0 ? "In Progress" : index % 3 === 1 ? "Queued" : "Open";
            const statusTone =
              status === "In Progress"
                ? "progress"
                : status === "Queued"
                  ? "neutral"
                  : "warn";

            return `
              <tr>
                <td>${escapeHtml(item)}</td>
                <td>${owner}</td>
                <td><span class="pill pill-${statusTone}">${status}</span></td>
              </tr>
            `;
          })
          .join("")}
      </tbody>
    </table>
  `;
}

function renderMetrics(page) {
  const metrics = [
    ["Status", page.status.label],
    ["Owner", page.owner],
    ["Event Type", page.eventType],
    ["Schedule", page.schedule],
    ["Duration", page.duration]
  ];

  return `
    <div class="metric-row">
      ${metrics
        .map(
          ([label, value], index) => `
            <div class="metric-cell ${index === 0 ? "metric-status" : ""}">
              <div class="metric-label">${escapeHtml(label)}</div>
              <div class="metric-value">${escapeHtml(value)}</div>
            </div>
          `
        )
        .join("")}
    </div>
  `;
}

function renderSidebarLinks() {
  const items = [
    ["Overview", "#overview"],
    ["Timeline", "#timeline"],
    ["Participants", "#participants"],
    ["Communications", "#communications"],
    ["Risks", "#risks"],
    ["Action Log", "#actions"]
  ];

  return `
    <nav class="side-nav">
      ${items
        .map(
          ([label, href], index) => `
            <a class="side-link ${index === 0 ? "active" : ""}" href="${href}">
              <span class="side-icon"></span>
              <span>${escapeHtml(label)}</span>
            </a>
          `
        )
        .join("")}
    </nav>
  `;
}

export function renderEventPage(event, allEvents, detailPathMode = "server") {
  const { metadata, sections, page, slug } = event;
  const postureTitle = metadata.posture_label || page.status.label;
  const postureSummary =
    metadata.posture_summary ||
    sections.overview?.text ||
    "Stakeholder view for exercise, gameday, or event planning.";
  const nextCheckpointTime = metadata.next_checkpoint_at || page.schedule;
  const nextCheckpointTitle =
    metadata.next_checkpoint_title ||
    sections.decisions?.items?.[0] ||
    sections.timeline?.blocks?.[2]?.title ||
    "Next checkpoint";
  const nextCheckpointNote =
    metadata.next_checkpoint_note ||
    sections.decisions?.items?.[1] ||
    "Discussion and decision review";
  const relatedEvents = allEvents.filter((item) => item.slug !== slug).slice(0, 2);
  const stylesheetPath = detailPathMode === "static" ? "../../styles.css" : "/styles.css";
  const homeHref = detailPathMode === "static" ? "../../index.html" : "/";
  const summaryText =
    sections.overview?.text ||
    metadata.summary ||
    "Stakeholder view for exercise, gameday, or event planning.";

  return layoutDocument(
    page.title,
    stylesheetPath,
    "detail-page",
    `
      <div class="app-frame">
        <header class="topbar">
          <div class="topbar-left">
            <a class="brand-mark" href="${homeHref}">web-public</a>
            <nav class="top-nav">
              <a href="${homeHref}">Dashboard</a>
              <a class="active" href="#overview">Current View</a>
              <a href="#timeline">Timeline</a>
              <a href="#actions">Actions</a>
            </nav>
          </div>
          <div class="topbar-right">
            ${renderPersonaSelector()}
            <span class="top-pill">Internal stakeholder view</span>
            <span class="profile-name">Daniel Morgan</span>
          </div>
        </header>

        <div class="workspace">
          <aside class="left-rail">
            <div class="rail-section">
              <p class="rail-title">Operations</p>
              ${renderSidebarLinks()}
            </div>
            <div class="rail-section">
              <p class="rail-title">Published Views</p>
              <div class="quick-links view-list">
                <a class="active-view" href="${detailEventHref(slug, detailPathMode)}">${escapeHtml(
                  page.title
                )}</a>
                ${relatedEvents
                  .map(
                    (item) => `
                      <a href="${detailEventHref(item.slug, detailPathMode)}">${escapeHtml(item.page.title)}</a>
                    `
                  )
                  .join("")}
              </div>
            </div>
            <div class="rail-footer">
              <div>web-public v0.1</div>
              <div>&copy; 2026 internal use</div>
            </div>
          </aside>

          <main class="content-stage">
            <section class="hero-block" id="overview">
              <div class="hero-head">
                <div>
                  <p class="eyebrow">${escapeHtml(page.eventType)}</p>
                  <h1>${escapeHtml(page.title)}</h1>
                </div>
              </div>
              ${renderMetrics(page)}
            </section>

            ${renderExecutiveStrip(event)}

            <section class="summary-band">
              <article class="summary-card">
                <p class="card-kicker">Scenario Summary</p>
                ${renderParagraphs(summaryText)}
              </article>
              <article class="summary-card">
                <p class="card-kicker">Roles And Responsibilities</p>
                ${renderParagraphs(
                  sections.roles?.text ||
                    "Add roles and responsibilities in the markdown source to give stakeholders clearer operational ownership."
                )}
              </article>
            </section>

            <section class="panel split-panel">
              <article class="info-panel">
                <h2>Objectives</h2>
                ${renderList(sections.objectives?.items, "Add objectives in the markdown file.", "ordered-look")}
              </article>
              <article class="info-panel">
                <h2>Scope</h2>
                ${renderParagraphs(sections.scope?.text)}
                ${renderList(sections.scope?.items, "", "compact-list")}
              </article>
            </section>

            <section class="panel" id="timeline">
              <div class="panel-heading">
                <h2>Timeline</h2>
                <a href="#actions">View action log</a>
              </div>
              ${renderTimeline(sections.timeline?.blocks)}
            </section>

            <section class="three-up">
              <article class="panel warning-panel" id="risks">
                <h2>Risks</h2>
                ${renderList(sections.risks?.items, "List planning risks.", "signal-list")}
              </article>
              <article class="panel">
                <h2>Dependencies</h2>
                ${renderList(sections.dependencies?.items, "List operational dependencies.", "signal-list amber")}
              </article>
              <article class="panel" id="communications">
                <h2>Communications Plan</h2>
                ${renderParagraphs(sections.communications?.text)}
                ${renderList(sections.communications?.items, "", "signal-list green")}
              </article>
            </section>

            <section class="panel bottom-grid">
              <article class="decision-panel">
                <h2>Decision Points</h2>
                ${renderList(sections.decisions?.items, "Add decision checkpoints.", "decision-list")}
              </article>
              <article class="action-panel" id="actions">
                <h2>Action Items</h2>
                ${renderActionTable(sections.actions?.items)}
              </article>
            </section>
          </main>

          <aside class="right-rail">
            <article class="rail-card posture-card">
              <p class="card-kicker">Current Posture</p>
              <div class="posture-box">
                <h2>${escapeHtml(postureTitle)}</h2>
                <p>${escapeHtml(postureSummary)}</p>
              </div>
            </article>

            <article class="rail-card">
              <p class="card-kicker">Key Stakeholders</p>
              <div class="stakeholder-stack">
                ${page.stakeholders
                  .map(
                    (stakeholder) => `
                      <div class="stakeholder-row">
                        <span class="stakeholder-badge"></span>
                        <div>
                          <strong>${escapeHtml(stakeholder)}</strong>
                          <span>Stakeholder group</span>
                        </div>
                      </div>
                    `
                  )
                  .join("")}
              </div>
            </article>

            <article class="rail-card" id="participants">
              <p class="card-kicker">Participants</p>
              ${renderList(sections.participants?.items, "Add named participants.", "compact-list")}
            </article>

            <article class="rail-card checkpoint-card">
              <p class="card-kicker">Next Checkpoint</p>
              <div class="checkpoint-box">
                <div class="checkpoint-time">${escapeHtml(nextCheckpointTime)}</div>
                <div class="checkpoint-title">${escapeHtml(nextCheckpointTitle)}</div>
                <p>${escapeHtml(nextCheckpointNote)}</p>
                <a class="primary-link" href="#timeline">View Timeline</a>
              </div>
            </article>

            <article class="rail-card">
              <p class="card-kicker">Reference</p>
              <dl class="reference-list">
                <div>
                  <dt>Source File</dt>
                  <dd>${escapeHtml(metadata.slug || "template")}</dd>
                </div>
                <div>
                  <dt>Rendering Mode</dt>
                  <dd>Read-only stakeholder dashboard</dd>
                </div>
              </dl>
            </article>
          </aside>
        </div>
      </div>
    `
  );
}
