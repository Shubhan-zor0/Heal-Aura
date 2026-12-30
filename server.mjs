import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { resolve, extname, normalize } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL(".", import.meta.url));
const port = Number(process.env.PORT || 4173);
const types = { ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".mjs": "text/javascript; charset=utf-8", ".svg": "image/svg+xml", ".json": "application/json; charset=utf-8" };

createServer(async (request, response) => {
  const pathname = decodeURIComponent(new URL(request.url || "/", `http://${request.headers.host || "localhost"}`).pathname);
  const safePath = normalize(pathname).replace(/^([.][.][/\\])+/, "").replace(/^[/\\]+/, "");
  let filePath = resolve(root, safePath || "index.html");
  if (!filePath.startsWith(root)) { response.writeHead(403); response.end("Forbidden"); return; }
  try {
    const body = await readFile(filePath);
    response.writeHead(200, { "Content-Type": types[extname(filePath)] || "application/octet-stream", "X-Content-Type-Options": "nosniff", "Cache-Control": "no-store" });
    response.end(body);
  } catch {
    if (!extname(pathname)) {
      try { const body = await readFile(resolve(root, "index.html")); response.writeHead(200, { "Content-Type": types[".html"] }); response.end(body); }
      catch { response.writeHead(404); response.end("Not found"); }
    } else { response.writeHead(404); response.end("Not found"); }
  }
}).listen(port, "0.0.0.0", () => process.stdout.write(`HealAura A.I running at http://localhost:${port}\n`));
