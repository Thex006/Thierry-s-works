// The five US demos, each on its own port, also reachable from a phone on the same Wi-Fi. Start: node serve.mjs
import http from "node:http"; import fs from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url";
const here = path.dirname(fileURLToPath(import.meta.url)), SITES = { "ve-tree": 3061, "cosmos-roofing": 3062, "williams-stained-glass": 3063, "action-sign-neon": 3064, "auger-mfg-specialists": 3065 };
const types = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".webp": "image/webp", ".ico": "image/x-icon", ".woff2": "font/woff2", ".txt": "text/plain" };
for (const [name, port] of Object.entries(SITES)) { const root = path.join(here, name) + path.sep;
  http.createServer((req, res) => { let p; try { p = decodeURIComponent((req.url || "/").split("?")[0]); } catch { res.writeHead(400); return res.end(); }
    let f = path.join(root, p); if (!f.startsWith(root)) { res.writeHead(403); return res.end(); }
    if (fs.existsSync(f + ".html") && !path.extname(f)) f += ".html"; else if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, "index.html");
    if (!fs.existsSync(f)) { f = path.join(root, "404.html"); res.statusCode = 404; }
    res.setHeader("Content-Type", types[path.extname(f)] || "application/octet-stream"); fs.createReadStream(f).on("error", () => res.end()).pipe(res);
  }).listen(port, "0.0.0.0", () => console.log(`${name}: http://localhost:${port}`)); }
