// Serve a local file or folder on 127.0.0.1 so every browser loads it over http
// (file:// breaks modules, fetch and some automation drivers).
import { createServer } from "node:http";
import { createReadStream } from "node:fs";
import { stat } from "node:fs/promises";
import { resolve, join, relative, extname, sep, dirname, basename } from "node:path";

const TYPES = {
  ".html": "text/html; charset=utf-8", ".htm": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8", ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8", ".json": "application/json",
  ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg",
  ".gif": "image/gif", ".webp": "image/webp", ".avif": "image/avif", ".ico": "image/x-icon",
  ".woff": "font/woff", ".woff2": "font/woff2", ".ttf": "font/ttf", ".otf": "font/otf",
  ".mp4": "video/mp4", ".webm": "video/webm", ".txt": "text/plain; charset=utf-8",
};

export async function serveTarget(input) {
  if (/^https?:\/\//i.test(input)) return { url: input, close: async () => {} };

  const full = resolve(input);
  const info = await stat(full).catch(() => null);
  if (!info) throw new Error(`Not found: ${input}`);
  const rootDir = info.isDirectory() ? full : dirname(full);
  const entry = info.isDirectory() ? "index.html" : basename(full);

  const server = createServer(async (req, res) => {
    try {
      const path = decodeURIComponent(new URL(req.url, "http://x").pathname);
      let file = join(rootDir, path);
      const rel = relative(rootDir, file);
      if (rel.startsWith("..") || rel.includes(`..${sep}`)) { res.writeHead(403).end(); return; }
      let s = await stat(file).catch(() => null);
      if (s?.isDirectory()) { file = join(file, "index.html"); s = await stat(file).catch(() => null); }
      if (!s) { res.writeHead(404).end("Not found"); return; }
      res.writeHead(200, {
        "content-type": TYPES[extname(file).toLowerCase()] || "application/octet-stream",
        "cache-control": "no-store",
      });
      createReadStream(file).pipe(res);
    } catch {
      res.writeHead(500).end();
    }
  });
  await new Promise((ok) => server.listen(0, "127.0.0.1", ok));
  const { port } = server.address();
  return {
    url: `http://127.0.0.1:${port}/${entry.split(sep).map(encodeURIComponent).join("/")}`,
    close: () => new Promise((ok) => server.close(() => ok())),
  };
}
