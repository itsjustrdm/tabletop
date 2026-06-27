import { cp, mkdir, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { loadAllEvents } from "./content.js";
import { renderEventPage, renderLandingPage } from "./render.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const appRoot = path.resolve(__dirname, "..");
const workspaceRoot = path.resolve(appRoot, "../..");
const contentRoot = path.join(workspaceRoot, "content");
const outputDir = path.join(appRoot, "dist");

async function build() {
  const events = await loadAllEvents(contentRoot);

  await rm(outputDir, { recursive: true, force: true });
  await mkdir(path.join(outputDir, "events"), { recursive: true });
  await writeFile(
    path.join(outputDir, "index.html"),
    renderLandingPage(events, "static"),
    "utf8"
  );
  await cp(path.join(__dirname, "styles.css"), path.join(outputDir, "styles.css"));

  for (const event of events) {
    const eventDir = path.join(outputDir, "events", event.slug);
    await mkdir(eventDir, { recursive: true });
    await writeFile(
      path.join(eventDir, "index.html"),
      renderEventPage(event, events, "static"),
      "utf8"
    );
  }

  console.log(`Built ${events.length} event pages in ${outputDir}`);
}

build().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
