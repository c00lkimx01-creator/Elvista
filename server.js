import express from "express";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = process.env.PORT || 3000;

// Large pool of Invidious / Piped compatible instances. We race them in parallel
// and return whichever responds first with valid data.
const INVIDIOUS_INSTANCES = [
  "https://id.420129.xyz",
  "https://invidious.nerdvpn.de",
  "https://inv.nadeko.net",
  "https://inv1.nadeko.net",
  "https://inv2.nadeko.net",
  "https://inv3.nadeko.net",
  "https://inv4.nadeko.net",
  "https://inv5.nadeko.net",
  "https://invidious.privacyredirect.com",
  "https://yewtu.be",
  "https://vid.puffyan.us",
  "https://iv.ggtyler.dev",
  "https://nyc1.iv.ggtyler.dev",
  "https://pol1.iv.ggtyler.dev",
  "https://cal1.iv.ggtyler.dev",
  "https://iv.duti.dev",
  "https://invidious.materialio.us",
  "https://invidious.lunivers.trade",
  "https://iteroni.com",
  "https://invidious.0011.lt",
  "https://iv.melmac.space",
  "https://rust.oskamp.nl",
  "https://invidious.f5.si",
  "https://eu-proxy.poketube.fun",
  "https://usa-proxy.poketube.fun",
  "https://usa-proxy2.poketube.fun",
  "https://invid-api.poketube.fun",
  "https://invidious.nietzospannend.nl",
  "https://invidious.einfachzocken.eu",
  "https://invidious.jing.rocks",
  "https://invidious.privacydev.net",
  "https://invidious.tiekoetter.com",
  "https://invidious.weblibre.org",
  "https://invidious.projectsegfau.lt",
  "https://invidious.fdn.fr",
  "https://invidious.protokolla.fi",
  "https://invidious.perennialte.ch",
  "https://invidious.private.coffee",
  "https://yt.cdaut.de",
  "https://yt.drgnz.club",
  "https://invidious.drgns.space",
  "https://invidious.reallyaweso.me",
  "https://iv.datura.network",
  "https://invidious.catspeed.cc",
  "https://invidious.schenkel.eti.br",
  "https://y.com.sb",
  "https://watch.thekitty.zone",
  "https://yt.artemislena.eu",
  "https://yt.funami.tech",
  "https://invidious.lidarshield.cloud",
];

function fetchWithTimeout(url, ms = 5000) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), ms);
  return fetch(url, { signal: ctrl.signal, headers: { "User-Agent": "Elvista/1.0" } })
    .finally(() => clearTimeout(t));
}

async function raceInvidious(pathAndQuery, validate = (d) => d != null) {
  const attempts = INVIDIOUS_INSTANCES.map(async (base) => {
    const r = await fetchWithTimeout(base + pathAndQuery, 6000);
    if (!r.ok) throw new Error(`${base} ${r.status}`);
    const ct = r.headers.get("content-type") || "";
    if (!ct.includes("application/json")) throw new Error(`${base} not json`);
    const data = await r.json();
    if (!validate(data)) throw new Error(`${base} invalid`);
    return data;
  });
  return Promise.any(attempts);
}

app.get("/api/trending", async (_req, res) => {
  try {
    const data = await raceInvidious("/api/v1/trending", (d) => Array.isArray(d) && d.length > 0);
    res.json(data);
  } catch (e) {
    res.status(502).json({ error: "all instances failed" });
  }
});

app.get("/api/search", async (req, res) => {
  const q = encodeURIComponent(String(req.query.q || ""));
  try {
    const data = await raceInvidious(`/api/v1/search?q=${q}&type=video`, (d) => Array.isArray(d));
    res.json(data);
  } catch (e) {
    res.status(502).json({ error: "all instances failed" });
  }
});

app.get("/api/video/:id", async (req, res) => {
  const id = encodeURIComponent(req.params.id);
  try {
    const data = await raceInvidious(`/api/v1/videos/${id}`, (d) => d && (d.title || d.videoId));
    res.json(data);
  } catch (e) {
    res.status(502).json({ error: "all instances failed" });
  }
});

// Static assets (style.css, app.js, etc.)
app.use(express.static(path.join(__dirname, "public"), { extensions: false, index: false }));

// Clean URL routes -> map to html files in /public
const pages = {
  "/": "index.html",
  "/menu": "index.html",
  "/login": "login.html",
  "/home": "home.html",
  "/watch": "watch.html",
  "/search": "search.html",
  "/trending": "trending.html",
  "/history": "history.html",
  "/subscriptions": "subscriptions.html",
};
for (const [route, file] of Object.entries(pages)) {
  app.get(route, (_req, res) => res.sendFile(path.join(__dirname, "public", file)));
}

// Backwards compatibility: /xxx.html -> redirect to clean URL
app.get(/^\/(home|watch|search|trending|history|subscriptions|login|index|menu)\.html$/, (req, res) => {
  const name = req.params[0];
  const target = name === "index" ? "/" : "/" + name;
  const qs = req.url.includes("?") ? req.url.slice(req.url.indexOf("?")) : "";
  res.redirect(target + qs);
});

app.listen(PORT, () => console.log(`Elvista on :${PORT}`));
