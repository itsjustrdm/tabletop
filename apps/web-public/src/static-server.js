import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const appRoot = path.resolve(__dirname, "..");
const distRoot = path.join(appRoot, "dist");
const port = Number(process.env.PORT || 3000);
const host = process.env.HOST || "0.0.0.0";

const MIME_TYPES = {
  ".css": "text/css; charset=utf-8",
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".txt": "text/plain; charset=utf-8"
};

function getContentType(filePath) {
  return MIME_TYPES[path.extname(filePath)] || "application/octet-stream";
}

function resolveRequestPath(urlPath) {
  if (urlPath === "/" || urlPath === "") {
    return path.join(distRoot, "index.html");
  }

  const trimmedPath = urlPath.replace(/^\/+/, "");
  const fullPath = path.join(distRoot, trimmedPath);

  if (trimmedPath.endsWith("/")) {
    return path.join(fullPath, "index.html");
  }

  if (!path.extname(trimmedPath)) {
    return path.join(fullPath, "index.html");
  }

  return fullPath;
}

const server = createServer(async (req, res) => {
  try {
    const requestUrl = new URL(req.url || "/", `http://${req.headers.host}`);
    const filePath = resolveRequestPath(requestUrl.pathname);
    const fileBuffer = await readFile(filePath);

    res.writeHead(200, { "Content-Type": getContentType(filePath) });
    res.end(fileBuffer);
  } catch (error) {
    const notFoundPath = path.join(distRoot, "index.html");

    try {
      const fallback = await readFile(notFoundPath);
      res.writeHead(404, { "Content-Type": "text/html; charset=utf-8" });
      res.end(fallback);
    } catch {
      res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
      res.end(`Not found: ${error.message}`);
    }
  }
});

server.listen(port, host, () => {
  console.log(`web-public static site running at http://${host}:${port}`);
});
