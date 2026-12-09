import { useEffect, useState, type FormEvent } from "react";

type FreeFilm = {
  id: string;
  title: string;
  year: string;
  creator: string;
  description: string;
  runtime: string;
  language: string;
  subjects: string[];
  licenseUrl: string;
  rights: string;
  thumbnailUrl: string;
  archiveUrl: string;
  embedUrl: string;
};

const CATEGORIES = [
  { id: "all", label: "Tous les films" },
  { id: "animation", label: "Animation" },
  { id: "adventure", label: "Aventure" },
  { id: "comedy", label: "Comédie" },
  { id: "documentary", label: "Documentaire" },
  { id: "drama", label: "Drame" },
  { id: "sciencefiction", label: "Science-fiction" },
];

function licenseLabel(url: string) {
  const value = url.toLowerCase();
  if (value.includes("publicdomain/mark")) return "Domaine public";
  if (value.includes("publicdomain/zero")) return "CC0";
  if (value.includes("by-sa")) return "CC BY-SA";
  if (value.includes("/by/")) return "CC BY";
  return "Licence déclarée";
}

export default function FreeMoviesPage() {
  const [films, setFilms] = useState<FreeFilm[]>([]);
  const [category, setCategory] = useState("all");
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [totalResults, setTotalResults] = useState(0);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeFilm, setActiveFilm] = useState<FreeFilm | null>(null);
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    async function loadFilms() {
      setLoading(true);
      setError("");
      try {
        const params = new URLSearchParams({ category, page: String(page) });
        if (search) params.set("q", search);
        const response = await fetch(`/api/free-movies?${params.toString()}`, { signal: controller.signal });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || "Impossible de charger le catalogue.");
        setFilms(data.films || []);
        setTotalResults(Number(data.totalResults || 0));
        setHasMore(Boolean(data.hasMore));
      } catch (err) {
        if (err instanceof Error && err.name === "AbortError") return;
        setFilms([]);
        setHasMore(false);
        setError(err instanceof Error ? err.message : "Une erreur est survenue.");
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }
    loadFilms();
    return () => controller.abort();
  }, [category, page, search, retry]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setActiveFilm(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPage(1);
    setSearch(searchInput.trim());
  }

  function handleCategory(nextCategory: string) {
    setCategory(nextCategory);
    setPage(1);
  }

  return (
    <main className="free-catalog-page">
      <section className="free-catalog-hero">
        <span className="free-catalog-kicker">LA BOBINE • CINÉMA LIBRE</span>
        <h1>Le cinéma <em>en accès libre.</em></h1>
        <p>Explorez des films accessibles gratuitement, avec une licence déclarée et un lecteur directement intégré.</p>
        <div className="free-catalog-hero-meta">
          <span>Sans abonnement</span><span>Lecture en ligne</span><span>Œuvres du domaine public et Creative Commons</span>
        </div>
      </section>

      <section className="free-catalog-content" aria-label="Catalogue de films gratuits">
        <div className="free-catalog-toolbar">
          <div>
            <span className="free-catalog-kicker">À DÉCOUVRIR</span>
            <h2>Le catalogue libre</h2>
            <p>{totalResults.toLocaleString("fr-FR")} film(s) vérifié(s) sur cette page</p>
          </div>
          <form className="free-catalog-search" onSubmit={handleSearch} role="search">
            <input
              type="search"
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              placeholder="Rechercher un film..."
              aria-label="Rechercher un film gratuit"
            />
            <button type="submit" aria-label="Rechercher">⌕</button>
          </form>
        </div>

        <div className="free-catalog-categories" aria-label="Filtrer par genre">
          {CATEGORIES.map((item) => (
            <button
              key={item.id}
              type="button"
              className={category === item.id ? "is-active" : ""}
              onClick={() => handleCategory(item.id)}
              aria-pressed={category === item.id}
            >
              {item.label}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="free-catalog-state" role="status">
            <span className="free-catalog-spinner" />
            <p>Recherche de films dans les archives…</p>
          </div>
        ) : error ? (
          <div className="free-catalog-state free-catalog-error">
            <h3>Le catalogue est momentanément indisponible</h3>
            <p>{error}</p>
            <button type="button" onClick={() => setRetry((value) => value + 1)}>Réessayer</button>
          </div>
        ) : films.length === 0 ? (
          <div className="free-catalog-state">
            <h3>Aucun film trouvé pour cette recherche</h3>
            <p>Essayez un autre titre ou choisissez une autre catégorie.</p>
            <button type="button" onClick={() => { setSearch(""); setSearchInput(""); handleCategory("all"); }}>Réinitialiser les filtres</button>
          </div>
        ) : (
          <>
            <div className="free-film-grid">
              {films.map((film) => (
                <article className="free-film-card" key={film.id}>
                  <button className="free-film-poster" type="button" onClick={() => setActiveFilm(film)} aria-label={`Lire ${film.title}`}>
                    <img src={film.thumbnailUrl} alt={`Visuel de ${film.title}`} loading="lazy" onError={(event) => { event.currentTarget.style.display = "none"; }} />
                    <span className="free-film-play" aria-hidden="true">▶</span>
                    <span className="free-film-badge">{licenseLabel(film.licenseUrl)}</span>
                  </button>
                  <div className="free-film-info">
                    <div className="free-film-meta">
                      {film.year && <span>{film.year.slice(0, 4)}</span>}
                      {film.runtime && <span>{film.runtime}</span>}
                    </div>
                    <h3>{film.title}</h3>
                    {film.creator && <p className="free-film-creator">{film.creator}</p>}
                    <p className="free-film-description">{film.description || "Consultez la fiche d’origine pour découvrir les informations sur ce film."}</p>
                    <div className="free-film-links">
                      <button type="button" onClick={() => setActiveFilm(film)}>Regarder le film <span>▶</span></button>
                      <a href={film.archiveUrl} target="_blank" rel="noopener noreferrer">Fiche et droits ↗</a>
                    </div>
                  </div>
                </article>
              ))}
            </div>
            <div className="free-catalog-pagination">
              <button type="button" disabled={page <= 1} onClick={() => setPage((value) => value - 1)}>← Précédent</button>
              <span>Page {page} · {films.length} film(s) affiché(s)</span>
              <button type="button" disabled={!hasMore} onClick={() => setPage((value) => value + 1)}>Suivant →</button>
            </div>
          </>
        )}

        <aside className="free-catalog-rights">
          <strong>À propos des droits</strong>
          <p>Les licences affichées sont celles déclarées sur Internet Archive par les déposants. Elles ne constituent pas une certification indépendante. Avant toute réutilisation, vérifiez la licence, les crédits et les éventuelles restrictions sur la fiche originale.</p>
          <a href="https://archive.org/" target="_blank" rel="noopener noreferrer">Consulter Internet Archive ↗</a>
        </aside>
      </section>

      {activeFilm && (
        <div className="free-film-modal" role="presentation" onMouseDown={(event) => {
          if (event.target === event.currentTarget) setActiveFilm(null);
        }}>
          <section className="free-film-dialog" role="dialog" aria-modal="true" aria-label={`Lecture de ${activeFilm.title}`}>
            <header>
              <div>
                <span className="free-catalog-kicker">LECTEUR INTERNET ARCHIVE</span>
                <h2>{activeFilm.title}</h2>
              </div>
              <button type="button" onClick={() => setActiveFilm(null)} aria-label="Fermer le lecteur">×</button>
            </header>
            <div className="free-film-player">
              <iframe
                src={activeFilm.embedUrl}
                title={`Lecture de ${activeFilm.title}`}
                allow="autoplay; fullscreen; picture-in-picture"
                allowFullScreen
                loading="lazy"
              />
            </div>
            <footer>
              <span>Licence déclarée : {licenseLabel(activeFilm.licenseUrl)}</span>
              <a href={activeFilm.archiveUrl} target="_blank" rel="noopener noreferrer">Vérifier la fiche et les droits ↗</a>
            </footer>
          </section>
        </div>
      )}
    </main>
  );
}
