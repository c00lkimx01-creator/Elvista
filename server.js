import express from "express";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = process.env.PORT || 3000;

const INVIDIOUS_INSTANCES = [
  "https://inv.nadeko.net",
  "https://invidious.nerdvpn.de",
  "https://invidious.privacyredirect.com",
  "https://yewtu.be",
];

async function invidiousFetch(pathAndQuery) {
  let lastErr;
  for (const base of INVIDIOUS_INSTANCES) {
    try {
      const r = await fetch(base + pathAndQuery, { headers: { "User-Agent": "Elvista/1.0" } });
      if (r.ok) return await r.json();
      lastErr = new Error(`${base} -> ${r.status}`);
    } catch (e) {
      lastErr = e;
    }
  }
  throw lastErr || new Error("all invidious instances failed");
}

app.get("/api/trending", async (_req, res) => {
  try {
    const data = await invidiousFetch("/api/v1/trending");
    res.json(data);
  } catch (e) {
    res.status(502).json({ error: String(e) });
  }
});

app.get("/api/search", async (req, res) => {
  const q = encodeURIComponent(String(req.query.q || ""));
  try {
    const data = await invidiousFetch(`/api/v1/search?q=${q}&type=video`);
    res.json(data);
  } catch (e) {
    res.status(502).json({ error: String(e) });
  }
});

app.get("/api/video/:id", async (req, res) => {
  try {
    const data = await invidiousFetch(`/api/v1/videos/${encodeURIComponent(req.params.id)}`);
    res.json(data);
  } catch (e) {
    res.status(502).json({ error: String(e) });
  }
});

app.use(express.static(path.join(__dirname, "public")));

app.get("/", (_req, res) => res.redirect("/login.html"));

app.listen(PORT, () => console.log(`Elvista on :${PORT}`));
