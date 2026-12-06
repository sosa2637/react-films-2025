const CATEGORY_QUERIES = {
  cinema: "actualité cinéma films séries",
  actors: "actualité acteurs actrices cinéma",
  oscars: "Oscars cinéma",
  "box office": "box office cinéma recettes",
  marvel: "Marvel films actualité",
  disney: "Disney films actualité",
  animation: "films animation actualité",
  netflix: "Netflix séries films actualité",
};

const FEED_BASE = "https://news.google.com/rss/search";

function decodeEntities(value = "") {
  return value
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&#(\d+);/g, (_, code) => String.fromCodePoint(Number(code)))
    .replace(/&#x([\da-f]+);/gi, (_, code) => String.fromCodePoint(parseInt(code, 16)));
}

function readTag(xml, tag) {
  const escaped = tag.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const match = xml.match(new RegExp(`<(?:[\\w.-]+:)?${escaped}(?:\\s[^>]*)?>([\\s\\S]*?)<\\/(?:[\\w.-]+:)?${escaped}\\s*>`, "i"));
  return match ? decodeEntities(match[1]).replace(/<[^>]+>/g, " ").replace(/\\s+/g, " ").trim() : "";
}

function parseItems(xml) {
  const entries = xml.match(/<(item|entry)(?:\\s[^>]*)?>[\\s\\S]*?<\\/\\1>/gi) || [];

  return entries.map((entry) => {
    const title = readTag(entry, "title");
    const description = readTag(entry, "description") || readTag(entry, "summary") || readTag(entry, "content");
    const publishedAt = readTag(entry, "pubDate") || readTag(entry, "published") || readTag(entry, "updated");
    const source = readTag(entry, "source") || "Actualités cinéma";
    const atomLink = entry.match(/<link\\b[^>]*href=["']([^"']+)["'][^>]*\\/?\s*>/i);
    const url = readTag(entry, "link") || (atomLink ? decodeEntities(atomLink[1]) : "");
    const imageMatch = entry.match(/<(?:media:content|media:thumbnail|enclosure)\\b[^>]*(?:url=["']([^"']+)["'])/i);
    const imageInDescription = description.match(/<img[^>]+src=["']([^"']+)["']/i);

    return {
      title,
      description: description.replace(/<[^>]+>/g, "").slice(0, 260),
      url,
      urlToImage: imageMatch?.[1] || imageInDescription?.[1] || "",
      publishedAt,
      source: { name: source },
    };
  }).filter((article) => article.title && article.url);
}

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "s-maxage=900, stale-while-revalidate=3600");
  res.setHeader("Access-Control-Allow-Methods", "GET");

  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return res.status(405).json({ error: "Méthode non autorisée." });
  }

  const category = String(req.query.category || "cinema").toLowerCase();
  const page = Math.max(1, Number.parseInt(req.query.page || "1", 10) || 1);
  const query = CATEGORY_QUERIES[category];

  if (!query) {
    return res.status(400).json({ error: "Catégorie inconnue." });
  }

  const rssUrl = new URL(FEED_BASE);
  rssUrl.searchParams.set("q", query);
  rssUrl.searchParams.set("hl", "fr");
  rssUrl.searchParams.set("gl", "FR");
  rssUrl.searchParams.set("ceid", "FR:fr");

  try {
    const response = await fetch(rssUrl, {
      headers: { "User-Agent": "LaBobine/1.0 (cinema news reader)" },
      signal: AbortSignal.timeout(9000),
    });

    if (!response.ok) {
      throw new Error(`Flux RSS indisponible: ${response.status}`);
    }

    const xml = await response.text();
    const allArticles = parseItems(xml);
    const pageSize = 9;
    const start = (page - 1) * pageSize;

    return res.status(200).json({
      articles: allArticles.slice(start, start + pageSize),
      totalResults: allArticles.length,
      page,
      pageSize,
      source: "Google Actualités – flux RSS",
    });
  } catch (error) {
    console.error("La Bobine RSS error:", error);
    return res.status(502).json({
      error: "Le flux d’actualités est temporairement indisponible.",
    });
  }
}
