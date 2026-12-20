// Photographs every template (desktop in a browser frame, and phone) for the
// 3D hero textures and template cards. Run with the app on port 3009:
//   npm start   then   npm run shots
import { chromium } from "playwright-core";
import fs from "node:fs";

const BASE = process.env.BASE || "http://localhost:3009";
const IDS = ["crumb", "fade", "hale", "still", "wildstem", "clearview"];
const exe = process.env.CHROME || ["/usr/bin/google-chrome", "C:/Program Files/Google/Chrome/Application/chrome.exe"].find((p) => fs.existsSync(p));
const browser = await chromium.launch({ executablePath: exe });
fs.mkdirSync("public/shots", { recursive: true });
for (const id of IDS) {
  const d = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1.25 });
  await d.goto(`${BASE}/shot/${id}`, { waitUntil: "networkidle" });
  await d.evaluate(() => document.fonts.ready);
  await d.screenshot({ path: `public/shots/${id}.jpg`, type: "jpeg", quality: 82 });
  await d.close();
  const p = await browser.newPage({ viewport: { width: 390, height: 780 }, deviceScaleFactor: 2 });
  await p.goto(`${BASE}/templates/${id}`, { waitUntil: "networkidle" });
  await p.evaluate(() => { document.fonts.ready; document.querySelector(".sticky")?.remove(); });
  await p.screenshot({ path: `public/shots/${id}-phone.jpg`, type: "jpeg", quality: 80 });
  await p.close();
  console.log("shot", id);
}
await browser.close();
