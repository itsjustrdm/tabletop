import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { loadAllEvents, loadEventContent } from "./content.js";
import { renderEventPage, renderLandingPage } from "./render.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const appRoot = path.resolve(__dirname, "..");
const workspaceRoot = path.resolve(appRoot, "../..");
const contentRoot = process.env.CONTENT_ROOT
  ? path.resolve(process.env.CONTENT_ROOT)
  : path.join(workspaceRoot, "content");
const stylesPath = path.join(__dirname, "styles.css");
const port = Number(process.env.PORT || 3000);
const host = process.env.HOST || "127.0.0.1";

async function serveStyles(res) {
  const css = await readFile(stylesPath, "utf8");
  res.writeHead(200, { "Content-Type": "text/css; charset=utf-8" });
  res.end(css);
}

async function serveLanding(res) {
  const events = await loadAllEvents(contentRoot);
  const html = renderLandingPage(events);
  res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
  res.end(html);
}

async function serveEvent(res, slug) {
  const [events, event] = await Promise.all([
    loadAllEvents(contentRoot),
    loadEventContent(contentRoot, slug)
  ]);

  if (!event) {
    res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("Event not found");
    return;
  }

  const html = renderEventPage(event, events);
  res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
  res.end(html);
}

const server = createServer(async (req, res) => {
  try {
    const url = new URL(req.url || "/", `http://${req.headers.host}`);

    if (url.pathname === "/styles.css") {
      await serveStyles(res);
      return;
    }

    if (url.pathname === "/" || url.pathname === "/index.html") {
      await serveLanding(res);
      return;
    }

    const eventMatch = url.pathname.match(/^\/events\/([^/]+)\/?$/);
    if (eventMatch) {
      await serveEvent(res, eventMatch[1]);
      return;
    }

    res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("Not found");
  } catch (error) {
    res.writeHead(500, { "Content-Type": "text/plain; charset=utf-8" });
    res.end(`Server error: ${error.message}`);
  }
});

server.listen(port, host, () => {
  console.log(`web-public running at http://${host}:${port}`);
});
