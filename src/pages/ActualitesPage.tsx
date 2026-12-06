import { useEffect, useState } from "react";

type Article = { title: string; description: string; url: string; urlToImage?: string; publishedAt?: string; source?: { name: string } };
type NewsResponse = { articles: Article[]; totalResults: number };
const CATEGORIES = [
  { key: "cinema", label: "À la une" }, { key: "actors", label: "Acteurs" },
  { key: "oscars", label: "Oscars & prix" }, { key: "box office", label: "Box-office" },
  { key: "marvel", label: "Marvel" }, { key: "disney", label: "Disney" },
  { key: "animation", label: "Animation" }, { key: "netflix", label: "Netflix" },
];
const PAGE_SIZE = 9;
function formatDate(value?: string) {
  if (!value) return "Récemment publié";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "Récemment publié" : new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "long", year: "numeric" }).format(date);
}
export default function ActualitesPage() {
  const [articles, setArticles] = useState<Article[]>([]);
  const [category, setCategory] = useState("cinema");
  const [page, setPage] = useState(1);
  const [totalResults, setTotalResults] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    async function loadNews() {
      setLoading(true); setError("");
      try {
        const params = new URLSearchParams({ category, page: String(page) });
        const response = await fetch("/api/news?" + params.toString(), { signal: controller.signal });
        const data: NewsResponse & { error?: string } = await response.json();
        if (!response.ok) throw new Error(data.error || "Le flux d’actualités est indisponible.");
        setArticles(Array.isArray(data.articles) ? data.articles : []);
        setTotalResults(Number(data.totalResults || 0));
      } catch (err) {
        if (err instanceof Error && err.name === "AbortError") return;
        setArticles([]); setTotalResults(0);
        setError(err instanceof Error ? err.message : "Une erreur est survenue.");
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }
    loadNews();
    return () => controller.abort();
  }, [category, page, retry]);
  const hasNextPage = page * PAGE_SIZE < totalResults;
  const featured = articles[0];
  const remaining = articles.slice(1);
  return (
    <main className="news-page news-page-modern">
      <section className="news-hero"><span className="page-eyebrow">LE MAGAZINE LA BOBINE</span><h1>L’actualité du cinéma.<br /><em>En grand écran.</em></h1><p>Les sorties, les talents, les récompenses et les histoires qui font vibrer le septième art.</p><div className="news-hero-meta"><span>FILMS & SÉRIES</span><span>•</span><span>ACTUALISÉ VIA FLUX RSS</span></div></section>
      <section className="news-content-wrap">
        <div className="news-section-heading"><div><span className="page-eyebrow">LE FIL D’ACTUALITÉ</span><h2>À suivre en ce moment</h2></div><span className="news-result-count">{totalResults} article(s)</span></div>
        <div className="news-categories" role="group" aria-label="Filtrer les actualités">{CATEGORIES.map((cat) => <button key={cat.key} type="button" aria-pressed={category === cat.key} className={"news-category-btn " + (category === cat.key ? "active" : "")} onClick={() => { setCategory(cat.key); setPage(1); }}>{cat.label}</button>)}</div>
        {loading ? <div className="news-loading-grid" role="status" aria-label="Chargement des actualités">{Array.from({ length: 6 }).map((_, i) => <div className="news-skeleton" key={i}><div /><span /><span /></div>)}</div> :
        error ? <div className="news-empty-state"><span className="news-empty-icon">!</span><h2>Le fil est momentanément indisponible</h2><p>{error}</p><button type="button" onClick={() => setRetry((value) => value + 1)}>Réessayer <span>↻</span></button></div> :
        articles.length === 0 ? <div className="news-empty-state"><span className="news-empty-icon">⌕</span><h2>Pas encore d’article dans cette sélection</h2><p>Essayez une autre rubrique ou revenez découvrir les prochaines publications.</p><button type="button" onClick={() => { setCategory("cinema"); setPage(1); }}>Voir les actualités à la une <span>→</span></button></div> :
        <>
          {page === 1 && featured && <article className="news-featured-card"><div className="news-featured-art">{featured.urlToImage ? <img src={featured.urlToImage} alt="" /> : <div className="news-art-placeholder"><span>LA BOBINE</span><strong>À LA UNE</strong></div>}<span className="news-featured-label">À LA UNE</span></div><div className="news-featured-copy"><span className="news-card-meta">{featured.source?.name || "Actualité cinéma"} · {formatDate(featured.publishedAt)}</span><h3>{featured.title}</h3><p>{featured.description || "Découvrez les derniers développements de l’actualité du cinéma."}</p><a href={featured.url} target="_blank" rel="noopener noreferrer">Lire l’article <span>↗</span></a></div></article>}
          <div className="news-grid">{(page === 1 ? remaining : articles).map((article) => <article key={article.url} className="news-card"><a className="news-card-art" href={article.url} target="_blank" rel="noopener noreferrer" aria-label={"Lire " + article.title}>{article.urlToImage ? <img src={article.urlToImage} alt="" loading="lazy" /> : <div className="news-art-placeholder"><span>LA BOBINE</span><strong>ACTUALITÉS</strong></div>}</a><div className="news-content"><span className="news-card-meta">{article.source?.name || "Source média"} · {formatDate(article.publishedAt)}</span><h3>{article.title}</h3>{article.description && <p>{article.description}</p>}<a className="news-link" href={article.url} target="_blank" rel="noopener noreferrer">Lire la suite <span>↗</span></a></div></article>)}</div>
          <div className="news-pagination"><button disabled={page === 1 || loading} onClick={() => setPage((value) => value - 1)}>← Précédent</button><span>Page {page}</span><button disabled={!hasNextPage || loading} onClick={() => setPage((value) => value + 1)}>Suivant →</button></div>
        </>}
        <p className="news-source-note">Les actualités sont issues de flux RSS publics. La lecture complète se fait sur le site de chaque média source.</p>
      </section>
    </main>
  );
}