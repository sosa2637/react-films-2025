// src/pages/ActualitesPage.tsx
import { useEffect, useState } from "react";

type Article = {
  title: string;
  description: string;
  url: string;
  urlToImage?: string;
  publishedAt?: string;
  source?: { name: string };
};

type NewsResponse = {
  articles: Article[];
  totalResults: number;
};

const CATEGORIES = [
  { key: "cinema", label: "Toutes" },
  { key: "actors", label: "Acteurs" },
  { key: "oscars", label: "Oscars" },
  { key: "box office", label: "Box-Office" },
  { key: "marvel", label: "Marvel" },
  { key: "disney", label: "Disney" },
  { key: "animation", label: "Animation" },
  { key: "netflix", label: "Netflix" },
];

const PAGE_SIZE = 9;

export default function ActualitesPage() {
  const [articles, setArticles] = useState<Article[]>([]);
  const [category, setCategory] = useState("cinema");
  const [page, setPage] = useState(1);
  const [totalResults, setTotalResults] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    async function loadNews() {
      setLoading(true);
      setError(null);

      try {
        const params = new URLSearchParams({
          category,
          page: String(page),
        });
        const response = await fetch(`/api/news?${params.toString()}`, {
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error("Impossible de récupérer les actualités.");
        }

        const data: NewsResponse = await response.json();
        setArticles(data.articles || []);
        setTotalResults(data.totalResults || 0);
      } catch (err) {
        if (err instanceof Error && err.name === "AbortError") return;
        setArticles([]);
        setTotalResults(0);
        setError("Impossible de charger les actualités pour le moment. Réessaie dans quelques instants.");
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    loadNews();
    return () => controller.abort();
  }, [category, page]);

  const hasNextPage = page * PAGE_SIZE < totalResults;

  return (
    <div className="news-page">
      <h1 className="news-title">📰 Actualités Cinéma</h1>

      <div className="news-categories">
        {CATEGORIES.map((cat) => (
          <button
            key={cat.key}
            className={`news-category-btn ${category === cat.key ? "active" : ""}`}
            onClick={() => {
              setCategory(cat.key);
              setPage(1);
            }}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {loading && <p>Chargement des actualités...</p>}
      {error && <p role="alert">{error}</p>}
      {!loading && !error && articles.length === 0 && (
        <p>Aucune actualité disponible dans cette catégorie pour le moment.</p>
      )}

      <div className="news-grid">
        {articles.map((article) => (
          <article key={article.url} className="news-card">
            {article.urlToImage && (
              <img
                src={article.urlToImage}
                alt=""
                className="news-img"
                loading="lazy"
              />
            )}
            <div className="news-content">
              <h2>{article.title}</h2>
              {article.description && <p>{article.description}</p>}
              <small>{article.source?.name || "Source média"}</small>
              {article.publishedAt && (
                <>
                  {" "}
                  <br />
                  <small>
                    {new Date(article.publishedAt).toLocaleDateString("fr-FR")}
                  </small>
                </>
              )}
              <a
                href={article.url}
                target="_blank"
                rel="noopener noreferrer"
                className="news-link"
              >
                Lire la suite →
              </a>
            </div>
          </article>
        ))}
      </div>

      <div className="news-pagination">
        <button disabled={page === 1 || loading} onClick={() => setPage((p) => p - 1)}>
          ← Précédent
        </button>
        <span>Page {page}</span>
        <button
          disabled={!hasNextPage || loading}
          onClick={() => setPage((p) => p + 1)}
        >
          Suivant →
        </button>
      </div>
    </div>
  );
}
