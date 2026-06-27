import { readdir, readFile } from "node:fs/promises";
import path from "node:path";

const SECTION_MAP = {
  Overview: "overview",
  Objectives: "objectives",
  Scope: "scope",
  Participants: "participants",
  "Roles And Responsibilities": "roles",
  Timeline: "timeline",
  Dependencies: "dependencies",
  "Risks And Failure Scenarios": "risks",
  "Communications Plan": "communications",
  "Decision Points": "decisions",
  "Action Items": "actions",
  "Reference Material": "references"
};

function stripQuotes(value) {
  if (
    (value.startsWith('"') && value.endsWith('"')) ||
    (value.startsWith("'") && value.endsWith("'"))
  ) {
    return value.slice(1, -1);
  }

  return value;
}

function parseScalar(value) {
  const trimmed = value.trim();

  if (trimmed === "true") return true;
  if (trimmed === "false") return false;
  if (/^-?\d+$/.test(trimmed)) return Number(trimmed);

  return stripQuotes(trimmed);
}

function parseFrontmatter(raw) {
  const metadata = {};
  const lines = raw.split("\n");
  let currentKey = null;

  for (const line of lines) {
    if (!line.trim()) {
      continue;
    }

    const listMatch = line.match(/^\s*-\s+(.*)$/);
    if (listMatch && currentKey) {
      metadata[currentKey].push(parseScalar(listMatch[1]));
      continue;
    }

    const entryMatch = line.match(/^([A-Za-z0-9_]+):\s*(.*)$/);
    if (!entryMatch) {
      currentKey = null;
      continue;
    }

    const [, key, value] = entryMatch;
    if (value.trim() === "") {
      metadata[key] = [];
      currentKey = key;
      continue;
    }

    metadata[key] = parseScalar(value);
    currentKey = null;
  }

  return metadata;
}

function normalizeSectionBody(body) {
  return body.trim().replace(/\n{3,}/g, "\n\n");
}

function parseMarkdownSections(rawBody) {
  const sections = {};
  let currentSection = null;
  let currentSubheading = null;

  for (const line of rawBody.split("\n")) {
    const headingMatch = line.match(/^#\s+(.+)$/);
    if (headingMatch) {
      currentSection = SECTION_MAP[headingMatch[1].trim()] ?? headingMatch[1].trim();
      sections[currentSection] = { content: [], items: [], blocks: [] };
      currentSubheading = null;
      continue;
    }

    if (!currentSection) {
      continue;
    }

    const subheadingMatch = line.match(/^##\s+(.+)$/);
    if (subheadingMatch) {
      currentSubheading = { title: subheadingMatch[1].trim(), lines: [] };
      sections[currentSection].blocks.push(currentSubheading);
      continue;
    }

    const listMatch = line.match(/^\s*-\s+(.*)$/);
    if (listMatch) {
      if (currentSubheading) {
        currentSubheading.lines.push(`- ${listMatch[1].trim()}`);
      } else {
        sections[currentSection].items.push(listMatch[1].trim());
      }
      continue;
    }

    if (currentSubheading) {
      currentSubheading.lines.push(line);
    } else {
      sections[currentSection].content.push(line);
    }
  }

  for (const section of Object.values(sections)) {
    section.text = normalizeSectionBody(section.content.join("\n"));
    section.blocks = section.blocks.map((block) => ({
      title: block.title,
      text: normalizeSectionBody(block.lines.join("\n"))
    }));
  }

  return sections;
}

function splitFrontmatter(raw) {
  if (!raw.startsWith("---\n")) {
    return { metadata: {}, body: raw };
  }

  const closingIndex = raw.indexOf("\n---\n", 4);
  if (closingIndex === -1) {
    return { metadata: {}, body: raw };
  }

  return {
    metadata: parseFrontmatter(raw.slice(4, closingIndex)),
    body: raw.slice(closingIndex + 5)
  };
}

function slugify(value) {
  return String(value || "event")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

function summarizeStatus(status) {
  const normalized = String(status || "draft").toLowerCase();

  if (normalized.includes("draft")) {
    return { label: "Draft", tone: "draft" };
  }

  if (normalized.includes("review")) {
    return { label: "In Review", tone: "review" };
  }

  if (normalized.includes("risk") || normalized.includes("watch")) {
    return { label: "Watch", tone: "watch" };
  }

  if (normalized.includes("active") || normalized.includes("track")) {
    return { label: "On Track", tone: "healthy" };
  }

  return { label: status || "Draft", tone: "default" };
}

function formatSchedule(isoValue) {
  if (!isoValue) {
    return "TBD";
  }

  const date = new Date(isoValue);
  if (Number.isNaN(date.getTime())) {
    return isoValue;
  }

  return new Intl.DateTimeFormat("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    timeZoneName: "short"
  }).format(date);
}

function deriveStakeholders(metadata) {
  if (Array.isArray(metadata.audience) && metadata.audience.length > 0) {
    return metadata.audience;
  }

  return ["Leadership", "Engineering", "Operations"];
}

function summarizeEvent(metadata, sections) {
  const slug = metadata.slug || slugify(metadata.title);
  const status = summarizeStatus(metadata.status);
  const startAt = metadata.start_at || "";

  return {
    metadata,
    sections,
    slug,
    page: {
      title: metadata.title || "Untitled Event",
      owner: metadata.owner || "Unassigned",
      eventType: metadata.event_type || "Event",
      schedule: formatSchedule(startAt),
      duration: metadata.duration_minutes
        ? `${metadata.duration_minutes} minutes`
        : "TBD",
      stakeholders: deriveStakeholders(metadata),
      status,
      startAt,
      summary:
        metadata.summary ||
        sections.overview?.text ||
        "Structured stakeholder view for exercise and event operations."
    }
  };
}

async function loadEventFile(filePath) {
  const raw = await readFile(filePath, "utf8");
  const { metadata, body } = splitFrontmatter(raw);
  const sections = parseMarkdownSections(body);
  const event = summarizeEvent(metadata, sections);

  return {
    ...event,
    filePath
  };
}

function sortEvents(events) {
  return [...events].sort((a, b) => {
    const aTime = a.page.startAt ? new Date(a.page.startAt).getTime() : 0;
    const bTime = b.page.startAt ? new Date(b.page.startAt).getTime() : 0;
    return bTime - aTime;
  });
}

export async function loadAllEvents(contentRoot) {
  const eventsDir = path.join(contentRoot, "events");
  const templatePath = path.join(contentRoot, "templates", "tabletop-template.md");
  const entries = await readdir(eventsDir, { withFileTypes: true }).catch(() => []);
  const markdownFiles = entries
    .filter((entry) => entry.isFile() && entry.name.endsWith(".md"))
    .map((entry) => path.join(eventsDir, entry.name));

  const filePaths = markdownFiles.length > 0 ? markdownFiles : [templatePath];
  const events = await Promise.all(filePaths.map((filePath) => loadEventFile(filePath)));

  return sortEvents(events);
}

export async function loadEventContent(contentRoot, slug) {
  const events = await loadAllEvents(contentRoot);

  if (!slug) {
    return events[0];
  }

  return events.find((event) => event.slug === slug) || null;
}
