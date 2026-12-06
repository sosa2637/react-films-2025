const CATEGORY_QUERIES = {
  cinema: 'cinéma OR film OR série OR "festival de cinéma"',
  actors: 'acteur OR actrice OR casting cinéma',
  oscars: 'Oscars OR récompenses cinéma',
  "box office": '"box office" OR "entrées cinéma" OR "recettes cinéma"',
  marvel: 'Marvel OR Avengers OR MCU',
  disney: 'Disney OR Pixar OR "Walt Disney"',
  animation: '"film animation" OR animation cinéma',
  netflix: 'Netflix OR "séries Netflix" OR "films Netflix"',
};
const FEED_BASE = "https://news.google.com/rss/search";

function decodeEntities(value = "") {
  return value.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'")
    .replace(/&#(\d+);/g, (_, code) => String.fromCodePoint(Number(code)))
    .replace(/&#x([\da-f]+);/gi, (_, code) => String.fromCodePoint(parseInt(code, 16)));
}
function extractTag(xml, tag) {
  const pattern = new RegExp("<(?:[\\w.-]+:)?" + tag + "(?:\\s[^>]*)?\\s*>([\\s\\S]*?)<\\/(?:[\\w.-]+:)?" + tag + "\\s*>", "i");
  const match = xml.match(pattern);
  return match ? decodeEntities(match[1].replace(/<[^>]*>/g, " ").replace(/\\s+/g, " ")).trim() : "";
}
function parseItems(xml) {
  const entries = xml.match(/<(?:item|entry)(?:\\s[^>]*)?>[\\s\\S]*?<\\/(?:item|entry)>/gi) || [];
  return entries.map((entry) => {
    const title = extractTag(entry, "title");
    const description = extractTag(entry, "description") || extractTag(entry, "summary") || extractTag(entry, "content");
    const publishedAt = extractTag(entry, "pubDate") || extractTag(entry, "published") || extractTag(entry, "updated");
    const source = extractTag(entry, "source") || "Actualités cinéma";
    let url = extractTag(entry, "link");
    if (!url) url = entry.match(/<link\b[^>]*href=["']([^"']+)["'][^>]*\/?\s*>/i)?.[1] || "";
    const image = entry.match(/<(?:media:content|media:thumbnail|enclosure)\b[^>]*(?:url|href)=["']([^"']+)["']/i)?.[1] || "";
    return { title, description: description.slice(0, 420), url, urlToImage: image, publishedAt, source: { name: source } };
  }).filter((item) => item.title && /^https?:\/\//i.test(item.url));
}
export default async function handler(req, res) {
  res.setHeader("Cache-Control", "s-maxage=600, stale-while-revalidate=1800");
  if (req.method !== "GET") { res.setHeader("Allow", "GET"); return res.status(405).json({ error: "Méthode non autorisée." }); }
  const category = String(req.query.category || "cinema").toLowerCase();
  const page = Math.min(20, Math.max(1, Number.parseInt(req.query.page || "1", 10) || 1));
  const query = CATEGORY_QUERIES[category];
  if (!query) return res.status(400).json({ error: "Catégorie inconnue." });
  const rssUrl = new URL(FEED_BASE);
  rssUrl.searchParams.set("q", "(" + query + ") when:30d");
  rssUrl.searchParams.set("hl", "fr"); rssUrl.searchParams.set("gl", "CA"); rssUrl.searchParams.set("ceid", "CA:fr");
  try {
    const response = await fetch(rssUrl, { headers: { "User-Agent": "Mozilla/5.0 (compatible; LaBobine/1.0)" }, signal: AbortSignal.timeout(12000) });
    if (!response.ok) throw new Error("Flux RSS indisponible: " + response.status);
    const xml = await response.text();
    const unique = [...new Map(parseItems(xml).map((item) => [item.url, item])).values()];
    const pageSize = 9, start = (page - 1) * pageSize;
    return res.status(200).json({ articles: unique.slice(start, start + pageSize), totalResults: unique.length, page, pageSize, source: "Google Actualités – flux RSS", updatedAt: new Date().toISOString() });
  } catch (error) {
    console.error("La Bobine RSS error:", error);
    return res.status(502).json({ error: "Le flux d’actualités est temporairement indisponible." });
  }
}