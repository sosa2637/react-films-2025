const ARCHIVE_API = "https://archive.org";

const LICENSE_QUERY = [
  'licenseurl:http*publicdomain*',
  'licenseurl:http*creativecommons.org/publicdomain/zero/*',
  'licenseurl:http*creativecommons.org/licenses/by/*',
  'licenseurl:http*creativecommons.org/licenses/by-sa/*',
  'licenseurl:http*creativecommons.org/licenses/by/2.0/*',
  'licenseurl:http*creativecommons.org/licenses/by/3.0/*',
  'licenseurl:http*creativecommons.org/licenses/by/4.0/*',
  'licenseurl:http*creativecommons.org/licenses/by-sa/2.0/*',
  'licenseurl:http*creativecommons.org/licenses/by-sa/3.0/*',
  'licenseurl:http*creativecommons.org/licenses/by-sa/4.0/*',
].join(" OR ");

const CATEGORIES = {
  all: "",
  animation: 'AND (subject:animation OR subject:cartoon)',
  adventure: 'AND (subject:adventure OR subject:adventures)',
  comedy: 'AND (subject:comedy OR subject:comedies)',
  documentary: 'AND (subject:documentary OR subject:documentaries)',
  drama: 'AND (subject:drama OR subject:dramas)',
  sciencefiction: 'AND (subject:"science fiction" OR subject:fantasy)',
};

function cleanText(value = "") {
  return String(value)
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/<[^>]*>/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/\s+/g, " ")
    .trim();
}

function isReusableLicense(url = "") {
  const value = String(url).toLowerCase();
  if (!value) return false;
  if (value.includes("creativecommons.org/licenses/publicdomain") || value.includes("creativecommons.org/publicdomain/mark") || value.includes("creativecommons.org/publicdomain/zero")) return true;
  return /creativecommons\.org\/licenses\/(by|by-sa)\/(1\.0|2\.0|2\.5|3\.0|4\.0)(\/|$)/.test(value);
}

function pickPlayableFile(files = []) {
  const playable = files.filter((file) => {
    const name = String(file.name || "").toLowerCase();
    return /\.(mp4|webm|ogv)$/.test(name) && !/(thumb|sample|preview|_itemimage)/.test(name);
  });
  playable.sort((a, b) => {
    const score = (file) => {
      const name = String(file.name || "").toLowerCase();
      return (name.endsWith(".mp4") ? 3 : name.endsWith(".webm") ? 2 : 1)
        + (String(file.source || "") === "derivative" ? 1 : 0);
    };
    return score(b) - score(a);
  });
  return playable[0] || null;
}

function getFirst(value) {
  return Array.isArray(value) ? value[0] : value;
}

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "s-maxage=1800, stale-while-revalidate=7200");
  res.setHeader("Access-Control-Allow-Methods", "GET");

  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return res.status(405).json({ error: "Méthode non autorisée." });
  }

  const category = String(req.query.category || "all").toLowerCase();
  const page = Math.min(20, Math.max(1, Number.parseInt(req.query.page || "1", 10) || 1));
  const search = String(req.query.q || "").trim().slice(0, 80);

  if (!Object.prototype.hasOwnProperty.call(CATEGORIES, category)) {
    return res.status(400).json({ error: "Catégorie inconnue." });
  }

  const clauses = ["mediatype:movies", "AND", `(${LICENSE_QUERY})`];
  if (CATEGORIES[category]) clauses.push(CATEGORIES[category]);
  if (search) {
    const safeSearch = search.replace(/[^\p{L}\p{N}\s']/gu, " ").replace(/\s+/g, " ").trim();
    if (safeSearch) {
      const terms = safeSearch.split(" ").map((word) => `(title:${word} OR subject:${word})`);
      clauses.push(`AND (${terms.join(" AND ")})`);
    }
  }

  const url = new URL(`${ARCHIVE_API}/advancedsearch.php`);
  url.searchParams.set("q", clauses.filter(Boolean).join(" "));
  ["identifier", "title", "year", "creator", "description", "licenseurl", "rights", "runtime", "language", "subject"].forEach((field) => url.searchParams.append("fl[]", field));
  url.searchParams.set("rows", "36");
  url.searchParams.set("page", String(page));
  url.searchParams.set("output", "json");
  url.searchParams.append("sort[]", "downloads desc");

  try {
    const response = await fetch(url, {
      headers: { "User-Agent": "LaBobine/1.0 (free legal films catalogue)" },
      signal: AbortSignal.timeout(12000),
    });
    if (!response.ok) throw new Error(`Internet Archive search: ${response.status}`);

    const payload = await response.json();
    const docs = payload.response?.docs || [];

    const verifiedItems = await Promise.all(docs.map(async (doc) => {
      if (!doc.identifier || !isReusableLicense(doc.licenseurl)) return null;
      try {
        const metadataResponse = await fetch(`${ARCHIVE_API}/metadata/${encodeURIComponent(doc.identifier)}`, {
          headers: { "User-Agent": "LaBobine/1.0 (free legal films catalogue)" },
          signal: AbortSignal.timeout(9000),
        });
        if (!metadataResponse.ok) return null;
        const metadata = await metadataResponse.json();
        const licenseUrl = metadata.metadata?.licenseurl || doc.licenseurl;
        if (!isReusableLicense(licenseUrl)) return null;
        const videoFile = pickPlayableFile(metadata.files);
        if (!videoFile) return null;

        return {
          id: doc.identifier,
          title: cleanText(getFirst(metadata.metadata?.title) || doc.title || doc.identifier),
          year: cleanText(getFirst(metadata.metadata?.year) || getFirst(metadata.metadata?.date) || doc.year || ""),
          creator: cleanText(getFirst(metadata.metadata?.creator) || getFirst(doc.creator) || ""),
          description: cleanText(getFirst(metadata.metadata?.description) || doc.description || "").slice(0, 520),
          runtime: cleanText(getFirst(metadata.metadata?.runtime) || doc.runtime || ""),
          language: cleanText(getFirst(metadata.metadata?.language) || doc.language || ""),
          subjects: (metadata.metadata?.subject || doc.subject || []).map?.(cleanText) || [],
          licenseUrl,
          rights: cleanText(getFirst(metadata.metadata?.rights) || doc.rights || "").slice(0, 360),
          fileName: videoFile.name,
          thumbnailUrl: `${ARCHIVE_API}/services/img/${encodeURIComponent(doc.identifier)}`,
          archiveUrl: `${ARCHIVE_API}/details/${encodeURIComponent(doc.identifier)}`,
          embedUrl: `${ARCHIVE_API}/embed/${encodeURIComponent(doc.identifier)}`,
        };
      } catch {
        return null;
      }
    }));

    const films = verifiedItems.filter(Boolean);
    return res.status(200).json({
      films,
      totalResults: payload.response?.numFound || films.length,
      page,
      pageSize: 36,
      source: "Internet Archive",
      notice: "Licence déclarée par le déposant ; vérifiez la fiche originale avant toute réutilisation.",
    });
  } catch (error) {
    console.error("La Bobine free films error:", error);
    return res.status(502).json({ error: "Le catalogue de films libres est momentanément indisponible." });
  }
}
